'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';
import {
  ArrowDownRight,
  ArrowUpRight,
  Building2,
  CalendarClock,
  Check,
  ChevronDown,
  Clock,
  Copy,
  FileSpreadsheet,
  Handshake,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  Printer,
  Scale,
  ShieldCheck,
  X,
} from 'lucide-react';

type ServiceId =
  | 'outsourcing-contable'
  | 'outsourcing-planillas'
  | 'asesorias'
  | 'revision-contable'
  | 'declaraciones-juradas'
  | 'alianzas-estrategicas';

type TaxRegimeId = 'rer' | 'rmt' | 'rg';
type PillarId = 'honestidad' | 'eficiencia' | 'responsabilidad';

interface ServiceItem {
  id: ServiceId;
  number: string;
  title: string;
  shortLabel: string;
  category: string;
  cadence: string;
  summary: string;
  deliverables: readonly string[];
  monthlyBase: number;
  baseHours: number;
}

interface ValuePillar {
  id: PillarId;
  roman: string;
  title: string;
  headline: string;
  description: string;
  standard: string;
}

interface TimelineStage {
  phase: string;
  step: string;
  title: string;
  detail: string;
  pillar: PillarId;
  output: string;
}

interface ClientLogo {
  id: string;
  index: string;
  name: string;
  sector: string;
  src: string;
  alt: string;
}

interface TaxRegime {
  id: TaxRegimeId;
  code: string;
  label: string;
  detail: string;
  multiplier: number;
  cadenceNote: string;
}

interface EstimateOutput {
  tierName: string;
  tierDescription: string;
  minFee: number;
  maxFee: number;
  teamHours: number;
  cadence: string;
  selectedServices: ServiceItem[];
  deliverables: string[];
  regime: TaxRegime;
}

const FONT_DISPLAY: React.CSSProperties = {
  fontFamily: 'var(--font-playfair), Georgia, serif',
};

const FONT_BODY: React.CSSProperties = {
  fontFamily: 'var(--font-dm-sans), sans-serif',
};

const FONT_MONO: React.CSSProperties = {
  fontFamily: 'var(--font-mono), monospace',
};

const EASE_EXECUTIVE = [0.22, 1, 0.36, 1] as const;

const PROPOSAL_REF = 'EP-PL-2026';

const CONTACT = {
  company: 'Estudio Contable Polo S.A.C.',
  shortName: 'Estudio Polo',
  motto: 'Honestidad · Eficiencia · Responsabilidad',
  address: 'Av. Bolívar N.° 524 Ofic. 414, Pueblo Libre',
  fullAddress: 'Av. Bolívar N.° 524 Ofic. 414, Pueblo Libre, Lima, Perú',
  district: 'Pueblo Libre',
  phone: '936 498 266',
  phoneHref: 'tel:+51936498266',
  whatsappNumber: '51936498266',
  email: 'jpolo@estudiopolo.com',
  altEmail: 'estudiopolo@gmail.com',
  website: 'https://estudiopolo.com',
  websiteLabel: 'estudiopolo.com',
  mapsUrl:
    'https://www.google.com/maps/search/?api=1&query=Av.+Bol%C3%ADvar+524+Pueblo+Libre+Lima+Per%C3%BA',
  portfolioEmail: 'gatodurmiendo1342@gmail.com',
} as const;

const NAV_LINKS = [
  { href: '#inicio', label: 'Inicio' },
  { href: '#historia', label: 'Historia' },
  { href: '#servicios', label: 'Servicios' },
  { href: '#alianzas', label: 'Alianzas' },
  { href: '#clientes', label: 'Clientes' },
  { href: '#cotizar', label: 'Cotizar' },
] as const;

const VALUE_PILLARS: readonly ValuePillar[] = [
  {
    id: 'honestidad',
    roman: 'I',
    title: 'Honestidad',
    headline: 'Criterio técnico claro antes de cada firma.',
    description:
      'Explicamos cada observación tributaria o laboral con evidencia documental. Priorizamos decisiones sostenibles frente a SUNAT y SUNAFIL por encima de atajos riesgosos.',
    standard: 'Transparencia documental',
  },
  {
    id: 'eficiencia',
    roman: 'II',
    title: 'Eficiencia',
    headline: 'Procesos ordenados que liberan horas gerenciales.',
    description:
      'Estandarizamos el acopio de comprobantes, conciliaciones y reportes periódicos para que su equipo dedique energía a la operación comercial y no a reprocesos contables.',
    standard: 'Cierre sin fricción',
  },
  {
    id: 'responsabilidad',
    roman: 'III',
    title: 'Responsabilidad',
    headline: 'Seguimiento anticipado de cada vencimiento.',
    description:
      'Cada planilla, aporte y declaración jurada atraviesa validación previa al cronograma oficial. Acompañamos la evolución de su empresa con respaldo constante.',
    standard: 'Cumplimiento puntual',
  },
];

const TIMELINE_STAGES: readonly TimelineStage[] = [
  {
    phase: 'Etapa 01',
    step: '01',
    title: 'Diagnóstico y orden inicial',
    detail:
      'Revisamos el régimen tributario, saldos pendientes, libros electrónicos y estado laboral para establecer una línea base confiable.',
    pillar: 'honestidad',
    output: 'Mapa de riesgos y plan de arranque',
  },
  {
    phase: 'Etapa 02',
    step: '02',
    title: 'Operación contable y planillas',
    detail:
      'Asumimos el registro mensual de operaciones, conciliaciones bancarias, boletas, T-Registro y PLAME con calendario compartido.',
    pillar: 'eficiencia',
    output: 'Estados financieros y planilla validada',
  },
  {
    phase: 'Etapa 03',
    step: '03',
    title: 'Cumplimiento y auditoría preventiva',
    detail:
      'Validamos declaraciones juradas mensuales y anuales, además de sustentar contratos y deducciones ante eventuales requerimientos.',
    pillar: 'responsabilidad',
    output: 'Expediente sustentatorio listo',
  },
  {
    phase: 'Etapa 04',
    step: '04',
    title: 'Crecimiento y alianzas estratégicas',
    detail:
      'Cuando la pyme escala, articulamos soporte legal, societario y financiero bajo un único punto de contacto en Pueblo Libre.',
    pillar: 'eficiencia',
    output: 'Acompañamiento directivo continuo',
  },
];

const CLIENT_LOGOS: readonly ClientLogo[] = [
  {
    id: 'global',
    index: '01',
    name: 'Globals Solution S.A.C.',
    sector: 'Servicios empresariales',
    src: '/images/propuestas/real/estudio-polo/cl-global.webp',
    alt: 'Logo de M&M Globals Solution S.A.C.',
  },
  {
    id: 'medialab',
    index: '02',
    name: 'Media Lab Agency',
    sector: 'Comunicación y medios',
    src: '/images/propuestas/real/estudio-polo/cl-medialab.webp',
    alt: 'Logo de Media Lab Agency',
  },
  {
    id: 'premium',
    index: '03',
    name: 'Premium Lubricantes',
    sector: 'Distribución automotriz',
    src: '/images/propuestas/real/estudio-polo/cl-premium.webp',
    alt: 'Logo de Premium Lubricantes',
  },
  {
    id: 'display',
    index: '04',
    name: 'Digital Display S.A.C.',
    sector: 'Tecnología visual',
    src: '/images/propuestas/real/estudio-polo/cl-display.webp',
    alt: 'Logo de Digital Display S.A.C.',
  },
  {
    id: 'estelar',
    index: '05',
    name: 'Estelar Latinoamérica',
    sector: 'Aviación comercial',
    src: '/images/propuestas/real/estudio-polo/cl-estelar.webp',
    alt: 'Logo de Aerolíneas Estelar Latinoamérica',
  },
  {
    id: 'sikerei',
    index: '06',
    name: 'Sikerei · Wild Brands',
    sector: 'Consumo y retail',
    src: '/images/propuestas/real/estudio-polo/cl-sikerei.webp',
    alt: 'Logo de Sikerei Wild Brands',
  },
  {
    id: 'taxa',
    index: '07',
    name: 'Laboratorio Oncológico Taxa',
    sector: 'Salud especializada',
    src: '/images/propuestas/real/estudio-polo/cl-taxa.webp',
    alt: 'Logo de Laboratorio Oncológico Taxa LOT',
  },
  {
    id: 'matlab',
    index: '08',
    name: 'matLab',
    sector: 'Servicios educativos y digitales',
    src: '/images/propuestas/real/estudio-polo/cl-matlab.webp',
    alt: 'Logo de matLab',
  },
];

const SERVICES: readonly ServiceItem[] = [
  {
    id: 'outsourcing-contable',
    number: '01',
    title: 'Outsourcing contable',
    shortLabel: 'Outsourcing contable',
    category: 'Gestión mensual',
    cadence: 'Cierre y reporte mensual',
    summary:
      'Gestión integral del ciclo contable con registros conciliados y estados financieros comprensibles para la dirección de su empresa.',
    deliverables: [
      'Registro de compras, ventas y libros electrónicos SIRE / PLE',
      'Conciliaciones bancarias y análisis de cuentas por cobrar y pagar',
      'Estados financieros mensuales y observaciones para gerencia',
    ],
    monthlyBase: 780,
    baseHours: 14,
  },
  {
    id: 'outsourcing-planillas',
    number: '02',
    title: 'Outsourcing de planillas',
    shortLabel: 'Planillas',
    category: 'Gestión laboral',
    cadence: 'Ciclo quincenal / mensual',
    summary:
      'Cálculo exacto de remuneraciones, beneficios sociales y declaraciones ante SUNAT, AFP, ONP y ESSALUD con absoluta confidencialidad.',
    deliverables: [
      'Emisión mensual de boletas de pago y cálculo de retenciones',
      'Altas, bajas y modificaciones en T-Registro y declaración PLAME',
      'Provisión y liquidación de vacaciones, CTS y gratificaciones',
    ],
    monthlyBase: 360,
    baseHours: 8,
  },
  {
    id: 'asesorias',
    number: '03',
    title: 'Asesorías tributarias y laborales',
    shortLabel: 'Asesorías',
    category: 'Consultoría preventiva',
    cadence: 'Acompañamiento continuo',
    summary:
      'Criterio técnico especializado para prevenir contingencias, ordenar contratos y responder requerimientos con respaldo normativo vigente.',
    deliverables: [
      'Absolución oportuna de consultas tributarias y laborales',
      'Evaluación preventiva de gastos deducibles y documentación',
      'Soporte técnico en fiscalizaciones o esquelas informativas',
    ],
    monthlyBase: 420,
    baseHours: 6,
  },
  {
    id: 'revision-contable',
    number: '04',
    title: 'Revisión y actualización contable',
    shortLabel: 'Revisión contable',
    category: 'Regularización',
    cadence: 'Diagnóstico y puesta al día',
    summary:
      'Depuración y reconstrucción ordenada de ejercicios anteriores o períodos atrasados para recuperar visibilidad financiera y control.',
    deliverables: [
      'Revisión documental de libros, saldos y comprobantes previos',
      'Corrección de inconsistencias y preparación de rectificatorias',
      'Entrega de balance conciliado listo para continuar operando',
    ],
    monthlyBase: 650,
    baseHours: 12,
  },
  {
    id: 'declaraciones-juradas',
    number: '05',
    title: 'Declaraciones juradas',
    shortLabel: 'Declaraciones',
    category: 'Cumplimiento fiscal',
    cadence: 'Cronograma mensual y anual',
    summary:
      'Determinación, validación cruzada y presentación puntual de obligaciones tributarias mensuales y declaración anual de renta.',
    deliverables: [
      'Determinación mensual de IGV y pago a cuenta de renta',
      'Preparación de la Declaración Jurada Anual del Impuesto a la Renta',
      'Archivo digital de constancias y papeles de trabajo',
    ],
    monthlyBase: 340,
    baseHours: 5,
  },
  {
    id: 'alianzas-estrategicas',
    number: '06',
    title: 'Alianzas estratégicas',
    shortLabel: 'Alianzas',
    category: 'Respaldo integral',
    cadence: 'Coordinación a medida',
    summary:
      'Articulación profesional con especialistas afines para atender frentes legales, societarios y corporativos sin dispersar interlocutores.',
    deliverables: [
      'Enlace coordinado con asesoría legal y derecho societario',
      'Apoyo en reorganizaciones, aumentos de capital y trámites',
      'Interlocución centralizada a través de su equipo asignado',
    ],
    monthlyBase: 480,
    baseHours: 6,
  },
];

const TAX_REGIMES: readonly TaxRegime[] = [
  {
    id: 'rer',
    code: 'RER',
    label: 'Régimen Especial',
    detail: 'Registro simplificado de compras y ventas.',
    multiplier: 0.9,
    cadenceNote: 'Validación mensual IGV–Renta',
  },
  {
    id: 'rmt',
    code: 'RMT',
    label: 'MYPE Tributario',
    detail: 'Control financiero y DJ Anual para pymes.',
    multiplier: 1.0,
    cadenceNote: 'Cierre mensual y DJ Anual',
  },
  {
    id: 'rg',
    code: 'RG',
    label: 'Régimen General',
    detail: 'Mayor profundidad contable y tributaria.',
    multiplier: 1.24,
    cadenceNote: 'Revisión ejecutiva y comité mensual',
  },
];

const ALLIANCE_PILLARS = [
  {
    index: 'A1',
    title: 'Soporte legal y corporativo',
    detail: 'Contratos comerciales, actas societarias y reorganizaciones alineadas al criterio contable.',
  },
  {
    index: 'A2',
    title: 'Estructura laboral preventiva',
    detail: 'Revisión de modalidades de contratación, reglamentos internos y preparación ante inspecciones.',
  },
  {
    index: 'A3',
    title: 'Visión financiera gerencial',
    detail: 'Lectura conjunta de márgenes, flujo tributario y orden documental para banca o inversionistas.',
  },
] as const;

function roundToFifty(value: number): number {
  return Math.round(value / 50) * 50;
}

function formatPEN(amount: number): string {
  return `S/ ${amount.toLocaleString('es-PE')}`;
}

function calculateScope(
  activeServiceIds: readonly ServiceId[],
  vouchers: number,
  headcount: number,
  regimeId: TaxRegimeId
): EstimateOutput {
  const regime =
    TAX_REGIMES.find((item) => item.id === regimeId) ?? TAX_REGIMES[1];
  const selectedServices = SERVICES.filter((svc) =>
    activeServiceIds.includes(svc.id)
  );
  const safeServices =
    selectedServices.length > 0 ? selectedServices : [SERVICES[0]];

  const hasAccounting = safeServices.some(
    (s) => s.id === 'outsourcing-contable'
  );
  const hasPayroll = safeServices.some(
    (s) => s.id === 'outsourcing-planillas'
  );
  const hasRegularization = safeServices.some(
    (s) => s.id === 'revision-contable'
  );

  const safeVouchers = Math.min(1200, Math.max(50, Math.round(vouchers)));
  const safeHeadcount = Math.min(80, Math.max(1, Math.round(headcount)));

  let subtotal = 0;
  let hours = 0;

  for (const svc of safeServices) {
    subtotal += svc.monthlyBase;
    hours += svc.baseHours;
  }

  // Volume adjustment for monthly vouchers
  if (hasAccounting || hasRegularization) {
    const voucherBlocks = Math.max(0, safeVouchers - 100);
    subtotal += voucherBlocks * (hasAccounting ? 1.55 : 0.9);
    hours += Math.ceil(voucherBlocks / 95) * (hasAccounting ? 2 : 1);
  }

  // Headcount adjustment for payroll
  if (hasPayroll) {
    const extraStaff = Math.max(0, safeHeadcount - 5);
    subtotal += extraStaff * 24;
    hours += Math.ceil(safeHeadcount * 0.45);
  }

  // Multi-service bundle synergy
  const bundleFactor =
    safeServices.length >= 4 ? 0.9 : safeServices.length >= 3 ? 0.94 : 1.0;

  const adjusted = subtotal * regime.multiplier * bundleFactor;
  const minFee = Math.max(450, roundToFifty(adjusted * 0.92));
  const maxFee = Math.max(minFee + 150, roundToFifty(adjusted * 1.12));

  let tierName = 'Orden Esencial';
  let tierDescription =
    'Acompañamiento focalizado para mantener libros, obligaciones y consultas en regla con visibilidad clara.';
  let cadence = regime.cadenceNote;

  if (safeServices.length >= 4 || safeVouchers >= 700 || safeHeadcount >= 40) {
    tierName = 'Dirección Corporativa';
    tierDescription =
      'Mesa dedicada para operaciones consolidadas con alto volumen documental, planilla numerosa y soporte multidisciplinario.';
    cadence = 'Seguimiento quincenal + comité ejecutivo mensual';
  } else if (
    safeServices.length >= 2 ||
    safeVouchers >= 300 ||
    safeHeadcount >= 15
  ) {
    tierName = 'Gestión Empresarial';
    tierDescription =
      'Esquema equilibrado para pymes en expansión que integran contabilidad, control laboral y prevención tributaria.';
    cadence = 'Cierre mensual + revisión ejecutiva de resultados';
  }

  const deliverables: string[] = [];
  if (hasAccounting) {
    deliverables.push(
      `Procesamiento y conciliación de hasta ${safeVouchers.toLocaleString('es-PE')} comprobantes/mes`
    );
  }
  if (hasPayroll) {
    deliverables.push(
      `Planilla integral para ${safeHeadcount} ${safeHeadcount === 1 ? 'colaborador' : 'colaboradores'} (PLAME, T-Registro y beneficios)`
    );
  }
  for (const svc of safeServices) {
    if (
      svc.id !== 'outsourcing-contable' &&
      svc.id !== 'outsourcing-planillas'
    ) {
      deliverables.push(svc.deliverables[0]);
    }
  }
  if (deliverables.length < 3) {
    deliverables.push('Archivo sustentatorio digital ordenado por período');
  }

  return {
    tierName,
    tierDescription,
    minFee,
    maxFee,
    teamHours: hours,
    cadence,
    selectedServices: safeServices,
    deliverables: deliverables.slice(0, 6),
    regime,
  };
}

function copyToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    return navigator.clipboard
      .writeText(text)
      .then(() => true)
      .catch(() => fallbackCopyText(text));
  }
  return Promise.resolve(fallbackCopyText(text));
}

function fallbackCopyText(text: string): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

function renderPillarIcon(id: PillarId) {
  if (id === 'honestidad') {
    return <ShieldCheck className="h-5 w-5" strokeWidth={1.6} />;
  }
  if (id === 'eficiencia') {
    return <Clock className="h-5 w-5" strokeWidth={1.6} />;
  }
  return <Scale className="h-5 w-5" strokeWidth={1.6} />;
}

/** Subtle architectural ledger hairline grid canvas for the deep burgundy band (60fps, zero blobs) */
function LedgerGridCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const parent = canvas.parentElement;
    if (!parent) return;

    let rafId = 0;
    let width = 0;
    let height = 0;
    let time = 0;

    const resize = () => {
      const rect = parent.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawFrame = (t: number) => {
      ctx.clearRect(0, 0, width, height);

      const cell = width < 640 ? 52 : 72;
      const offsetX = (width % cell) * 0.5;
      const offsetY = (height % cell) * 0.5;

      // Primary architectural vertical & horizontal hairlines
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.065)';
      ctx.beginPath();
      for (let x = offsetX; x <= width; x += cell) {
        const px = Math.floor(x) + 0.5;
        ctx.moveTo(px, 0);
        ctx.lineTo(px, height);
      }
      for (let y = offsetY; y <= height; y += cell) {
        const py = Math.floor(y) + 0.5;
        ctx.moveTo(0, py);
        ctx.lineTo(width, py);
      }
      ctx.stroke();

      // Secondary fine gold-champagne double-entry ledger horizontal ticks
      ctx.strokeStyle = 'rgba(230, 205, 181, 0.05)';
      ctx.beginPath();
      for (let y = offsetY + cell * 0.5; y <= height; y += cell) {
        const py = Math.floor(y) + 0.5;
        ctx.moveTo(0, py);
        ctx.lineTo(width, py);
      }
      ctx.stroke();

      // Subtle drifting calibration rule (strictly orthogonal, zero blobs)
      const cols = Math.max(1, Math.floor(width / cell));
      const rows = Math.max(1, Math.floor(height / cell));
      const scanX = offsetX + ((t * 14) % Math.max(cell, width));
      const scanY = offsetY + ((t * 9) % Math.max(cell, height));

      ctx.strokeStyle = 'rgba(230, 205, 181, 0.14)';
      ctx.beginPath();
      ctx.moveTo(scanX, 0);
      ctx.lineTo(scanX, height);
      ctx.moveTo(0, scanY);
      ctx.lineTo(width, scanY);
      ctx.stroke();

      // Crisp crosshair intersection ticks pulsing slowly across the ledger grid
      ctx.strokeStyle = 'rgba(230, 205, 181, 0.28)';
      ctx.beginPath();
      for (let r = 0; r <= rows; r += 2) {
        for (let c = 0; c <= cols; c += 2) {
          const ix = Math.floor(offsetX + c * cell) + 0.5;
          const iy = Math.floor(offsetY + r * cell) + 0.5;
          const pulse = 0.5 + 0.5 * Math.sin(t * 1.1 + c * 0.8 + r * 0.6);
          if (pulse > 0.62) {
            const arm = 4;
            ctx.moveTo(ix - arm, iy);
            ctx.lineTo(ix + arm, iy);
            ctx.moveTo(ix, iy - arm);
            ctx.lineTo(ix, iy + arm);
          }
        }
      }
      ctx.stroke();

      // Intersection marker square on the moving caliper axis
      ctx.fillStyle = 'rgba(230, 205, 181, 0.42)';
      ctx.fillRect(scanX - 2, scanY - 2, 4, 4);
    };

    resize();
    drawFrame(0);

    const observer = new ResizeObserver(() => {
      resize();
      if (prefersReducedMotion) drawFrame(0);
    });
    observer.observe(parent);

    if (!prefersReducedMotion) {
      let last = performance.now();
      const tick = (now: number) => {
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        time += dt;
        drawFrame(time);
        rafId = window.requestAnimationFrame(tick);
      };
      rafId = window.requestAnimationFrame(tick);
    }

    return () => {
      observer.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [prefersReducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}

/** Crisp architectural Pueblo Libre schematic map block (Av. Bolívar N.° 524 Ofic. 414) */
function PuebloLibreMapBlock() {
  return (
    <div className="relative flex h-full flex-col justify-between bg-[#F8F6F6]">
      <div className="flex items-center justify-between border-b border-[#E2DADB] bg-[#FFFFFF] px-5 py-3.5 sm:px-6">
        <div className="flex items-center gap-2.5">
          <MapPin className="h-4 w-4 text-[#5F2A35]" strokeWidth={1.7} />
          <span
            className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#1E1819]"
            style={FONT_MONO}
          >
            Plano referencial · Pueblo Libre
          </span>
        </div>
        <span
          className="text-[10px] uppercase tracking-[0.16em] text-[#63424B] tabular-nums"
          style={FONT_MONO}
        >
          12.072° S · 77.064° O
        </span>
      </div>

      <div className="relative flex-1 overflow-hidden bg-[#F8F6F6] p-4 sm:p-6">
        <svg
          viewBox="0 0 600 360"
          role="img"
          aria-label="Mapa esquemático de Av. Bolívar N.° 524, Ofic. 414 en Pueblo Libre, Lima"
          className="h-full w-full border border-[#E2DADB] bg-[#FFFFFF]"
        >
          {/* Drafting paper grid */}
          <defs>
            <pattern
              id="polo-map-grid"
              width="30"
              height="30"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 30 0 L 0 0 0 30"
                fill="none"
                stroke="#EFE9EA"
                strokeWidth="1"
              />
            </pattern>
          </defs>
          <rect width="600" height="360" fill="url(#polo-map-grid)" />

          {/* Urban blocks */}
          <rect x="44" y="42" width="110" height="92" fill="#F8F6F6" stroke="#E2DADB" />
          <rect x="180" y="42" width="128" height="92" fill="#F8F6F6" stroke="#E2DADB" />
          <rect x="336" y="42" width="108" height="92" fill="#F8F6F6" stroke="#E2DADB" />
          <rect x="470" y="42" width="88" height="92" fill="#F8F6F6" stroke="#E2DADB" />

          <rect x="44" y="196" width="110" height="118" fill="#F8F6F6" stroke="#E2DADB" />
          <rect x="180" y="196" width="128" height="118" fill="#EFEAEF" stroke="#D9CFD5" />
          <rect x="336" y="196" width="108" height="118" fill="#F8F6F6" stroke="#E2DADB" />
          <rect x="470" y="196" width="88" height="118" fill="#F8F6F6" stroke="#E2DADB" />

          {/* Plaza Bolívar / Parque landmark tint */}
          <rect
            x="208"
            y="222"
            width="72"
            height="64"
            fill="#FFFFFF"
            stroke="#3B2997"
            strokeOpacity="0.35"
            strokeDasharray="3 3"
          />
          <text
            x="244"
            y="251"
            textAnchor="middle"
            fill="#3B2997"
            fontSize="9"
            fontFamily="var(--font-mono), monospace"
            letterSpacing="0.8"
          >
            ZONA
          </text>
          <text
            x="244"
            y="264"
            textAnchor="middle"
            fill="#3B2997"
            fontSize="9"
            fontFamily="var(--font-mono), monospace"
            letterSpacing="0.8"
          >
            BOLÍVAR
          </text>

          {/* Secondary avenues */}
          <line x1="167" y1="0" x2="167" y2="360" stroke="#DDD3D5" strokeWidth="14" />
          <line x1="322" y1="0" x2="322" y2="360" stroke="#DDD3D5" strokeWidth="14" />
          <line x1="457" y1="0" x2="457" y2="360" stroke="#DDD3D5" strokeWidth="14" />

          {/* Primary corridor: Av. Bolívar */}
          <line x1="0" y1="165" x2="600" y2="165" stroke="#5F2A35" strokeOpacity="0.16" strokeWidth="34" />
          <line x1="0" y1="165" x2="600" y2="165" stroke="#5F2A35" strokeWidth="2.5" strokeDasharray="8 6" />

          {/* Street labels */}
          <text
            x="76"
            y="159"
            fill="#5F2A35"
            fontSize="11"
            fontWeight="600"
            fontFamily="var(--font-mono), monospace"
            letterSpacing="1.2"
          >
            AV. BOLÍVAR
          </text>
          <text
            x="498"
            y="159"
            textAnchor="middle"
            fill="#5F2A35"
            fontSize="10"
            fontFamily="var(--font-mono), monospace"
            letterSpacing="0.8"
          >
            → AV. BRASIL
          </text>
          <text
            x="167"
            y="34"
            textAnchor="middle"
            fill="#63424B"
            fontSize="9"
            fontFamily="var(--font-mono), monospace"
            letterSpacing="0.7"
          >
            AV. UNIVERSITARIA
          </text>
          <text
            x="322"
            y="34"
            textAnchor="middle"
            fill="#63424B"
            fontSize="9"
            fontFamily="var(--font-mono), monospace"
            letterSpacing="0.7"
          >
            AV. SUCRE
          </text>
          <text
            x="457"
            y="34"
            textAnchor="middle"
            fill="#63424B"
            fontSize="9"
            fontFamily="var(--font-mono), monospace"
            letterSpacing="0.7"
          >
            JR. ARICA
          </text>

          {/* Compass mark */}
          <g transform="translate(550, 314)">
            <circle cx="0" cy="0" r="18" fill="#FFFFFF" stroke="#E2DADB" />
            <path d="M0 -11 L3.5 0 L0 -2 L-3.5 0 Z" fill="#5F2A35" />
            <path d="M0 11 L3.5 0 L0 2 L-3.5 0 Z" fill="#BDB1B4" />
            <text
              x="0"
              y="-22"
              textAnchor="middle"
              fill="#63424B"
              fontSize="8"
              fontFamily="var(--font-mono), monospace"
            >
              N
            </text>
          </g>

          {/* Target location pin: Av. Bolívar N.° 524 Ofic. 414 */}
          <g transform="translate(388, 165)">
            <circle cx="0" cy="0" r="26" fill="#5F2A35" fillOpacity="0.12" />
            <circle cx="0" cy="0" r="14" fill="#5F2A35" fillOpacity="0.22" />
            <circle cx="0" cy="0" r="7" fill="#5F2A35" stroke="#FFFFFF" strokeWidth="2.5" />
            <line x1="0" y1="-14" x2="0" y2="-46" stroke="#3B2997" strokeWidth="1.5" />
            <rect
              x="-88"
              y="-88"
              width="176"
              height="44"
              fill="#1E1819"
            />
            <rect
              x="-88"
              y="-88"
              width="5"
              height="44"
              fill="#3B2997"
            />
            <text
              x="-74"
              y="-70"
              fill="#FFFFFF"
              fontSize="10.5"
              fontWeight="600"
              fontFamily="var(--font-dm-sans), sans-serif"
            >
              Estudio Contable Polo S.A.C.
            </text>
            <text
              x="-74"
              y="-54"
              fill="#E6CDB5"
              fontSize="9"
              fontFamily="var(--font-mono), monospace"
            >
              Av. Bolívar 524 · Ofic. 414
            </text>
          </g>
        </svg>
      </div>

      <div className="flex flex-col gap-3 border-t border-[#E2DADB] bg-[#FFFFFF] px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <p className="text-[13px] font-medium text-[#1E1819]">
            {CONTACT.address}
          </p>
          <p className="text-[12px] text-[#63424B]">
            Acceso directo por Av. Bolívar · Atención previa cita
          </p>
        </div>
        <a
          href={CONTACT.mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center justify-center gap-2 border border-[#5F2A35] bg-[#FFFFFF] px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.14em] text-[#5F2A35] transition-colors hover:bg-[#5F2A35] hover:text-[#FFFFFF]"
          style={FONT_MONO}
        >
          <span>Abrir en Maps</span>
          <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.7} />
        </a>
      </div>
    </div>
  );
}

export function EstudioPoloProposal() {
  const prefersReducedMotion = useReducedMotion();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activePillar, setActivePillar] = useState<PillarId>('honestidad');
  const [activeStage, setActiveStage] = useState<number>(0);
  const [expandedService, setExpandedService] = useState<ServiceId | null>(
    'outsourcing-contable'
  );
  const [highlightedClient, setHighlightedClient] = useState<string | null>(
    null
  );

  // Calculator state
  const [selectedServices, setSelectedServices] = useState<ServiceId[]>([
    'outsourcing-contable',
    'outsourcing-planillas',
  ]);
  const [voucherCount, setVoucherCount] = useState<number>(180);
  const [headcount, setHeadcount] = useState<number>(14);
  const [taxRegime, setTaxRegime] = useState<TaxRegimeId>('rmt');
  const [calculatorNotice, setCalculatorNotice] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<'brief' | 'email' | null>(null);

  // Scroll parallax refs
  const heroRef = useRef<HTMLElement | null>(null);
  const timelineRef = useRef<HTMLElement | null>(null);

  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const videoY = useTransform(heroScroll, [0, 1], ['0%', '14%']);
  const plateY = useTransform(heroScroll, [0, 1], [0, -28]);

  const { scrollYProgress: timelineScroll } = useScroll({
    target: timelineRef,
    offset: ['start 0.85', 'end 0.35'],
  });
  const ruleScaleX = useTransform(timelineScroll, [0, 1], [0.12, 1]);

  const estimate = useMemo(
    () => calculateScope(selectedServices, voucherCount, headcount, taxRegime),
    [selectedServices, voucherCount, headcount, taxRegime]
  );

  const proposalSheet = useMemo(() => {
    const lines = [
      `SOLICITUD DE PROPUESTA — ${PROPOSAL_REF}`,
      `Destinatario: ${CONTACT.company}`,
      `Sede: ${CONTACT.address}`,
      `Servicios seleccionados: ${estimate.selectedServices
        .map((s) => s.title)
        .join(', ')}`,
      `Régimen tributario: ${estimate.regime.code} (${estimate.regime.label})`,
      `Comprobantes mensuales: ${voucherCount.toLocaleString('es-PE')}`,
      `Colaboradores en planilla: ${
        selectedServices.includes('outsourcing-planillas')
          ? `${headcount} ${headcount === 1 ? 'colaborador' : 'colaboradores'}`
          : 'No incluido'
      }`,
      `Plan recomendado: ${estimate.tierName}`,
      `Rango referencial mensual: ${formatPEN(estimate.minFee)} – ${formatPEN(
        estimate.maxFee
      )}`,
      `Horas dedicadas estimadas: ${estimate.teamHours} h/mes`,
      `Cadencia sugerida: ${estimate.cadence}`,
      '',
      'Solicito agendar una reunión breve para revisar documentación y confirmar la cotización formal.',
    ];
    return lines.join('\n');
  }, [estimate, voucherCount, headcount, selectedServices]);

  const mailtoHref = useMemo(() => {
    const subject = encodeURIComponent(
      `Cotización ${estimate.tierName} (${PROPOSAL_REF}) — ${CONTACT.shortName}`
    );
    const body = encodeURIComponent(proposalSheet);
    return `mailto:${CONTACT.email}?subject=${subject}&body=${body}`;
  }, [estimate.tierName, proposalSheet]);

  const whatsappHref = useMemo(() => {
    const message = encodeURIComponent(
      `Hola ${CONTACT.company}, comparto mi estimación referencial:\n\n${proposalSheet}`
    );
    return `https://wa.me/${CONTACT.whatsappNumber}?text=${message}`;
  }, [proposalSheet]);

  const voucherPct = ((voucherCount - 50) / (1200 - 50)) * 100;
  const headcountPct = ((headcount - 1) / (80 - 1)) * 100;
  const payrollActive = selectedServices.includes('outsourcing-planillas');

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  const handleToggleService = useCallback((id: ServiceId) => {
    setSelectedServices((current) => {
      const exists = current.includes(id);
      if (exists && current.length === 1) {
        setCalculatorNotice(
          'Mantenga al menos un servicio seleccionado para calcular el alcance.'
        );
        return current;
      }
      setCalculatorNotice(null);
      return exists ? current.filter((item) => item !== id) : [...current, id];
    });
  }, []);

  const handleAddServiceToCalculator = useCallback((id: ServiceId) => {
    setSelectedServices((current) =>
      current.includes(id) ? current : [...current, id]
    );
    setCalculatorNotice(null);
    if (typeof document !== 'undefined') {
      document.getElementById('cotizar')?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }
  }, []);

  const handleCopy = useCallback(
    async (value: string, key: 'brief' | 'email') => {
      const ok = await copyToClipboard(value);
      if (ok) {
        setCopiedKey(key);
        window.setTimeout(() => {
          setCopiedKey((prev) => (prev === key ? null : prev));
        }, 2200);
      }
    },
    []
  );

  const handleNavClick = useCallback((href: string) => {
    setMobileMenuOpen(false);
    if (href === '#alianzas') {
      setExpandedService('alianzas-estrategicas');
    }
  }, []);

  const handlePrintSheet = useCallback(() => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  }, []);

  const currentPillar =
    VALUE_PILLARS.find((p) => p.id === activePillar) ?? VALUE_PILLARS[0];
  const marqueeRowA = useMemo(
    () => [...CLIENT_LOGOS, ...CLIENT_LOGOS],
    []
  );
  const marqueeRowB = useMemo(() => {
    const shifted = [...CLIENT_LOGOS.slice(4), ...CLIENT_LOGOS.slice(0, 4)];
    return [...shifted, ...shifted];
  }, []);

  return (
    <div
      className="min-h-screen w-full overflow-x-clip bg-[#FFFFFF] text-[#1E1819] selection:bg-[#5F2A35] selection:text-[#FFFFFF]"
      style={FONT_BODY}
    >
      {/* Scoped keyframes for smooth zero-re-render dual-row marquee and architectural range sliders */}
      <style>{`
        @keyframes polo-marquee-left {
          0% { transform: translate3d(0, 0, 0); }
          100% { transform: translate3d(-50%, 0, 0); }
        }
        @keyframes polo-marquee-right {
          0% { transform: translate3d(-50%, 0, 0); }
          100% { transform: translate3d(0, 0, 0); }
        }
        .polo-marquee-left {
          animation: polo-marquee-left 34s linear infinite;
        }
        .polo-marquee-right {
          animation: polo-marquee-right 38s linear infinite;
        }
        .polo-marquee-wrap:hover .polo-marquee-left,
        .polo-marquee-wrap:hover .polo-marquee-right {
          animation-play-state: paused;
        }
        @media (prefers-reduced-motion: reduce) {
          .polo-marquee-left,
          .polo-marquee-right {
            animation: none;
          }
        }
        .polo-range {
          -webkit-appearance: none;
          appearance: none;
          height: 4px;
          outline: none;
          cursor: pointer;
        }
        .polo-range::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 18px;
          height: 18px;
          background: #FFFFFF;
          border: 2px solid #5F2A35;
          cursor: pointer;
          transition: transform 0.15s ease, border-color 0.15s ease;
        }
        .polo-range::-webkit-slider-thumb:hover {
          transform: scale(1.12);
          border-color: #3B2997;
        }
        .polo-range::-moz-range-thumb {
          width: 18px;
          height: 18px;
          background: #FFFFFF;
          border: 2px solid #5F2A35;
          border-radius: 0px;
          cursor: pointer;
        }
        .polo-range-indigo::-webkit-slider-thumb {
          border-color: #3B2997;
        }
        .polo-range-indigo::-moz-range-thumb {
          border-color: #3B2997;
        }
      `}</style>

      {/* 1. Crisp White Masthead Navbar (#FFFFFF + 1px #E2DADB rule) */}
      <header className="sticky top-0 z-40 border-b border-[#E2DADB] bg-[#FFFFFF]/98 backdrop-blur-sm">
        <div className="mx-auto flex h-[74px] max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
          <a
            href="#inicio"
            onClick={() => handleNavClick('#inicio')}
            className="flex shrink-0 items-center bg-[#FFFFFF] py-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5F2A35]"
            aria-label={`${CONTACT.company} — Ir al inicio`}
          >
            <Image
              src="/images/propuestas/real/estudio-polo/logo.png"
              alt="Logo oficial de Estudio Contable Polo S.A.C."
              width={590}
              height={157}
              priority
              className="h-9 w-auto max-w-[210px] object-contain object-left sm:h-11 sm:max-w-none"
            />
          </a>

          <nav
            aria-label="Navegación principal"
            className="hidden items-center gap-6 lg:flex xl:gap-8"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => handleNavClick(link.href)}
                className="whitespace-nowrap text-[13px] font-medium tracking-[0.02em] text-[#63424B] transition-colors hover:text-[#5F2A35]"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <a
              href="#contacto"
              className="hidden items-center gap-2 whitespace-nowrap bg-[#5F2A35] px-5 py-2.5 text-[11px] font-medium uppercase tracking-[0.14em] text-[#FFFFFF] transition-colors hover:bg-[#481F28] md:inline-flex"
              style={FONT_MONO}
            >
              <span>Solicitar asesoría</span>
              <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.8} />
            </a>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((open) => !open)}
              className="flex h-11 w-11 items-center justify-center border border-[#E2DADB] bg-[#FFFFFF] text-[#1E1819] transition-colors hover:border-[#5F2A35] hover:text-[#5F2A35] lg:hidden"
              aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
              aria-expanded={mobileMenuOpen}
              aria-controls="polo-mobile-drawer"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" strokeWidth={1.6} />
              ) : (
                <Menu className="h-5 w-5" strokeWidth={1.6} />
              )}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.nav
              id="polo-mobile-drawer"
              aria-label="Menú móvil"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.24, ease: EASE_EXECUTIVE }}
              className="overflow-hidden border-t border-[#E2DADB] bg-[#FFFFFF] lg:hidden"
            >
              <div className="flex flex-col px-5 py-4 sm:px-8">
                {NAV_LINKS.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={() => handleNavClick(link.href)}
                    className="flex items-center justify-between border-b border-[#E2DADB] py-3.5 text-[17px] font-medium text-[#1E1819] transition-colors hover:text-[#5F2A35]"
                    style={FONT_DISPLAY}
                  >
                    <span>{link.label}</span>
                    <ArrowUpRight
                      className="h-4 w-4 text-[#5F2A35]"
                      strokeWidth={1.6}
                    />
                  </a>
                ))}
                <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <a
                    href="#contacto"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-center gap-2 bg-[#5F2A35] px-4 py-3 text-[11px] font-medium uppercase tracking-[0.14em] text-[#FFFFFF]"
                    style={FONT_MONO}
                  >
                    <span>Solicitar asesoría</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                  <a
                    href={CONTACT.phoneHref}
                    className="flex items-center justify-center gap-2 border border-[#E2DADB] bg-[#F8F6F6] px-4 py-3 text-[11px] font-medium uppercase tracking-[0.14em] text-[#1E1819] tabular-nums"
                    style={FONT_MONO}
                  >
                    <Phone className="h-3.5 w-3.5 text-[#5F2A35]" />
                    <span>{CONTACT.phone}</span>
                  </a>
                </div>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>

      {/* 2. Monograph-style Architectural Hero (#F8F6F6 + #5F2A35 side accent bar) */}
      <section
        id="inicio"
        ref={heroRef}
        className="relative w-full overflow-hidden border-b border-[#E2DADB] bg-[#F8F6F6]"
      >
        {/* Signature left vertical burgundy architectural bar */}
        <div
          className="pointer-events-none absolute inset-y-0 left-0 w-1.5 bg-[#5F2A35] sm:w-2"
          aria-hidden="true"
        />

        <div className="mx-auto grid max-w-7xl grid-cols-1 lg:grid-cols-12">
          {/* Left editorial column */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: EASE_EXECUTIVE }}
            className="flex flex-col justify-between px-6 pb-12 pt-11 sm:px-10 sm:pb-16 sm:pt-16 lg:col-span-7 lg:border-r lg:border-[#E2DADB] lg:py-20 lg:pr-12"
          >
            <div>
              {/* Eyebrow rule */}
              <div className="mb-7 flex flex-wrap items-center gap-3 border-b border-[#E2DADB] pb-4">
                <span className="h-px w-8 bg-[#5F2A35]" aria-hidden="true" />
                <span
                  className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#5F2A35]"
                  style={FONT_MONO}
                >
                  {CONTACT.motto}
                </span>
              </div>

              <h1
                className="text-[2.15rem] font-medium leading-[1.08] tracking-[-0.025em] text-[#1E1819] sm:text-5xl lg:text-[3.35rem] xl:text-[3.7rem]"
                style={FONT_DISPLAY}
              >
                Rigor contable y planillas estratégicas para empresas que crecen
                en Lima.
              </h1>

              <p className="mt-6 max-w-2xl text-[15px] leading-[1.7] text-[#63424B] sm:text-[17px]">
                En <span className="font-medium text-[#1E1819]">{CONTACT.company}</span>{' '}
                respaldamos a pymes y equipos directivos en outsourcing contable,
                administración de planillas, declaraciones juradas y asesoría
                tributaria y laboral desde nuestra sede en Pueblo Libre.
              </p>

              {/* Dual CTAs */}
              <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
                <a
                  href="#cotizar"
                  className="inline-flex items-center justify-center gap-2.5 bg-[#5F2A35] px-6 py-3.5 text-[12px] font-medium uppercase tracking-[0.13em] text-[#FFFFFF] transition-colors hover:bg-[#481F28]"
                  style={FONT_MONO}
                >
                  <span>Calcular alcance mensual</span>
                  <ArrowDownRight className="h-4 w-4" strokeWidth={1.8} />
                </a>
                <a
                  href="#servicios"
                  className="inline-flex items-center justify-center gap-2 border border-[#1E1819]/25 bg-[#FFFFFF] px-6 py-3.5 text-[12px] font-medium uppercase tracking-[0.13em] text-[#1E1819] transition-colors hover:border-[#3B2997] hover:text-[#3B2997]"
                  style={FONT_MONO}
                >
                  <span>Conocer al equipo</span>
                  <ArrowUpRight className="h-4 w-4" strokeWidth={1.7} />
                </a>
              </div>
            </div>

            {/* Bottom Monograph architectural ledger strip */}
            <div className="mt-12 grid grid-cols-1 border-t border-[#E2DADB] pt-6 sm:grid-cols-3 sm:divide-x sm:divide-[#E2DADB]">
              <div className="pb-4 sm:pb-0 sm:pr-5">
                <p
                  className="text-[10px] uppercase tracking-[0.18em] text-[#63424B]"
                  style={FONT_MONO}
                >
                  Práctica integral
                </p>
                <p
                  className="mt-1.5 text-lg font-medium text-[#1E1819]"
                  style={FONT_DISPLAY}
                >
                  06 áreas de servicio
                </p>
              </div>
              <div className="border-t border-[#E2DADB] py-4 sm:border-t-0 sm:px-5 sm:py-0">
                <p
                  className="text-[10px] uppercase tracking-[0.18em] text-[#63424B]"
                  style={FONT_MONO}
                >
                  Empresas respaldadas
                </p>
                <p
                  className="mt-1.5 text-lg font-medium text-[#1E1819]"
                  style={FONT_DISPLAY}
                >
                  08 firmas visibles
                </p>
              </div>
              <div className="border-t border-[#E2DADB] pt-4 sm:border-t-0 sm:pl-5 sm:pt-0">
                <p
                  className="text-[10px] uppercase tracking-[0.18em] text-[#63424B]"
                  style={FONT_MONO}
                >
                  Línea directa
                </p>
                <a
                  href={CONTACT.phoneHref}
                  className="mt-1.5 inline-block text-lg font-medium text-[#5F2A35] underline decoration-[#5F2A35]/35 underline-offset-4 transition-colors hover:text-[#3B2997] tabular-nums"
                  style={FONT_DISPLAY}
                >
                  {CONTACT.phone}
                </a>
              </div>
            </div>
          </motion.div>

          {/* Right full-height video frame with scroll parallax */}
          <div className="relative overflow-hidden border-t border-[#E2DADB] bg-[#1E1819] lg:col-span-5 lg:border-t-0">
            <div className="relative h-[380px] w-full overflow-hidden sm:h-[460px] lg:h-full lg:min-h-[610px]">
              <motion.div
                style={prefersReducedMotion ? undefined : { y: videoY }}
                className="absolute inset-0 -top-[6%] h-[116%] w-full"
              >
                <video
                  src="/videos/propuesta-polo.mp4"
                  poster="/images/propuestas/real/estudio-polo/equipo.webp"
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  aria-label="Presentación visual del equipo ejecutivo de Estudio Contable Polo S.A.C."
                  className="h-full w-full object-cover object-center"
                />
              </motion.div>

              {/* Subtle architectural gradient scrim */}
              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1E1819]/75 via-[#1E1819]/15 to-[#5F2A35]/20"
                aria-hidden="true"
              />

              {/* Architectural top rule tag */}
              <div className="absolute left-5 top-5 flex items-center gap-2 border border-[#FFFFFF]/30 bg-[#1E1819]/65 px-3 py-1.5 backdrop-blur-sm sm:left-6 sm:top-6">
                <span className="h-1.5 w-1.5 bg-[#E6CDB5]" aria-hidden="true" />
                <span
                  className="text-[10px] uppercase tracking-[0.18em] text-[#FFFFFF]"
                  style={FONT_MONO}
                >
                  Lima · Perú
                </span>
              </div>

              {/* Crisp floating Royal Indigo stat plate */}
              <motion.div
                style={prefersReducedMotion ? undefined : { y: plateY }}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.16, ease: EASE_EXECUTIVE }}
                className="absolute bottom-5 left-5 right-5 border-l-4 border-[#FFFFFF] bg-[#3B2997] p-5 text-[#FFFFFF] shadow-lg sm:bottom-7 sm:left-6 sm:right-auto sm:max-w-[300px]"
              >
                <p
                  className="text-[10px] uppercase tracking-[0.18em] text-[#FFFFFF]/80"
                  style={FONT_MONO}
                >
                  Sede institucional
                </p>
                <p
                  className="mt-1.5 text-[1.15rem] font-medium leading-snug text-[#FFFFFF]"
                  style={FONT_DISPLAY}
                >
                  Pueblo Libre · Av. Bolívar 524
                </p>
                <p
                  className="mt-2 border-t border-[#FFFFFF]/20 pt-2 text-[11px] tracking-[0.06em] text-[#FFFFFF]/90"
                  style={FONT_MONO}
                >
                  Oficina 414 · {CONTACT.email}
                </p>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Interactive Values & History Timeline (#5F2A35 deep burgundy band + 60fps hairline canvas) */}
      <section
        id="historia"
        ref={timelineRef}
        className="relative scroll-mt-20 overflow-hidden border-b border-[#481F28] bg-[#5F2A35] py-20 text-[#FFFFFF] sm:py-28"
      >
        <LedgerGridCanvas />

        <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.55, ease: EASE_EXECUTIVE }}
            className="mb-14 grid grid-cols-1 gap-6 border-b border-[#FFFFFF]/18 pb-9 lg:grid-cols-12 lg:items-end"
          >
            <div className="lg:col-span-7">
              <div className="mb-3 flex items-center gap-3">
                <span className="h-px w-7 bg-[#E6CDB5]" aria-hidden="true" />
                <span
                  className="text-[11px] uppercase tracking-[0.2em] text-[#E6CDB5]"
                  style={FONT_MONO}
                >
                  Historia y principios
                </span>
              </div>
              <h2
                className="text-3xl font-medium leading-[1.1] tracking-[-0.02em] text-[#FFFFFF] sm:text-4xl lg:text-[2.8rem]"
                style={FONT_DISPLAY}
              >
                Tres valores que guían cada cierre contable y cada auditoría
              </h2>
            </div>
            <p className="text-[15px] leading-[1.7] text-[#EDE4E6] lg:col-span-5">
              Nuestro trabajo se sostiene en el método y la cercanía: acompañamos
              a las empresas desde la organización documental inicial hasta la
              consolidación de planillas y obligaciones tributarias complejas.
            </p>
          </motion.div>

          {/* Interactive 3 Values selector */}
          <div className="grid grid-cols-1 border border-[#FFFFFF]/20 lg:grid-cols-12">
            <div className="divide-y divide-[#FFFFFF]/18 lg:col-span-5 lg:border-r lg:border-[#FFFFFF]/20">
              {VALUE_PILLARS.map((pillar) => {
                const isSelected = activePillar === pillar.id;
                return (
                  <button
                    key={pillar.id}
                    type="button"
                    onClick={() => setActivePillar(pillar.id)}
                    className={`group flex w-full items-center justify-between gap-4 px-6 py-6 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#E6CDB5] ${
                      isSelected
                        ? 'bg-[#FFFFFF] text-[#1E1819]'
                        : 'bg-[#5F2A35]/75 text-[#FFFFFF] hover:bg-[#4F212B]'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <span
                        className={`text-xs font-medium tracking-[0.18em] ${
                          isSelected ? 'text-[#5F2A35]' : 'text-[#E6CDB5]'
                        }`}
                        style={FONT_MONO}
                      >
                        {pillar.roman}
                      </span>
                      <div>
                        <span
                          className="block text-2xl font-medium leading-tight"
                          style={FONT_DISPLAY}
                        >
                          {pillar.title}
                        </span>
                        <span
                          className={`mt-1 block text-[11px] uppercase tracking-[0.14em] ${
                            isSelected ? 'text-[#63424B]' : 'text-[#EDE4E6]/80'
                          }`}
                          style={FONT_MONO}
                        >
                          {pillar.standard}
                        </span>
                      </div>
                    </div>
                    <span
                      className={`shrink-0 ${
                        isSelected ? 'text-[#3B2997]' : 'text-[#E6CDB5]'
                      }`}
                    >
                      {renderPillarIcon(pillar.id)}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col justify-between bg-[#481F28]/85 p-7 sm:p-10 lg:col-span-7">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentPillar.id}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.28, ease: EASE_EXECUTIVE }}
                >
                  <span
                    className="inline-block border border-[#E6CDB5]/45 px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-[#E6CDB5]"
                    style={FONT_MONO}
                  >
                    Pilar {currentPillar.roman} · {currentPillar.standard}
                  </span>
                  <h3
                    className="mt-5 text-2xl font-medium leading-[1.2] text-[#FFFFFF] sm:text-3xl"
                    style={FONT_DISPLAY}
                  >
                    {currentPillar.headline}
                  </h3>
                  <p className="mt-4 max-w-2xl text-[15px] leading-[1.75] text-[#EDE4E6]">
                    {currentPillar.description}
                  </p>
                </motion.div>
              </AnimatePresence>

              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#FFFFFF]/18 pt-5">
                <span
                  className="text-[11px] uppercase tracking-[0.16em] text-[#E6CDB5]"
                  style={FONT_MONO}
                >
                  {CONTACT.motto}
                </span>
                <span
                  className="text-[11px] tracking-[0.06em] text-[#EDE4E6]/85"
                  style={FONT_MONO}
                >
                  Estudio Contable Polo S.A.C.
                </span>
              </div>
            </div>
          </div>

          {/* Scroll-triggered horizontal progress rule + accompaniment milestones */}
          <div className="mt-16">
            <div className="mb-4 flex items-center justify-between gap-4">
              <span
                className="text-[11px] uppercase tracking-[0.18em] text-[#E6CDB5]"
                style={FONT_MONO}
              >
                Ruta de acompañamiento a pymes
              </span>
              <span
                className="hidden text-[10px] uppercase tracking-[0.16em] text-[#EDE4E6]/80 sm:inline"
                style={FONT_MONO}
              >
                Haga clic en cada etapa para inspeccionar
              </span>
            </div>

            <div className="relative mb-6 h-[2px] w-full bg-[#FFFFFF]/20">
              <motion.div
                style={{
                  scaleX: prefersReducedMotion ? 1 : ruleScaleX,
                  transformOrigin: '0% 50%',
                }}
                className="h-full w-full bg-[#E6CDB5]"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {TIMELINE_STAGES.map((stage, idx) => {
                const isSelected = activeStage === idx;
                return (
                  <motion.button
                    key={stage.step}
                    type="button"
                    onClick={() => {
                      setActiveStage(idx);
                      setActivePillar(stage.pillar);
                    }}
                    initial={{ opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{
                      duration: 0.45,
                      delay: idx * 0.06,
                      ease: EASE_EXECUTIVE,
                    }}
                    className={`flex flex-col justify-between border p-5 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E6CDB5] ${
                      isSelected
                        ? 'border-[#E6CDB5] bg-[#FFFFFF] text-[#1E1819]'
                        : 'border-[#FFFFFF]/18 bg-[#481F28]/65 text-[#FFFFFF] hover:border-[#E6CDB5]/60'
                    }`}
                  >
                    <div>
                      <div className="mb-3 flex items-center justify-between">
                        <span
                          className={`text-[10px] uppercase tracking-[0.18em] ${
                            isSelected ? 'text-[#5F2A35]' : 'text-[#E6CDB5]'
                          }`}
                          style={FONT_MONO}
                        >
                          {stage.phase}
                        </span>
                        <span
                          className={`text-xs font-semibold tabular-nums ${
                            isSelected ? 'text-[#3B2997]' : 'text-[#FFFFFF]/70'
                          }`}
                          style={FONT_MONO}
                        >
                          {stage.step}
                        </span>
                      </div>
                      <h4
                        className="text-[1.15rem] font-medium leading-snug"
                        style={FONT_DISPLAY}
                      >
                        {stage.title}
                      </h4>
                      <p
                        className={`mt-2.5 text-[13px] leading-[1.6] ${
                          isSelected ? 'text-[#63424B]' : 'text-[#EDE4E6]/90'
                        }`}
                      >
                        {stage.detail}
                      </p>
                    </div>
                    <p
                      className={`mt-5 border-t pt-3 text-[10px] uppercase tracking-[0.14em] ${
                        isSelected
                          ? 'border-[#E2DADB] text-[#3B2997]'
                          : 'border-[#FFFFFF]/15 text-[#E6CDB5]'
                      }`}
                      style={FONT_MONO}
                    >
                      Entregable: {stage.output}
                    </p>
                  </motion.button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 4. 8 Real Corporate Clients Wall + Smooth Dual-Row Marquee (#FFFFFF) */}
      <section
        id="clientes"
        className="scroll-mt-20 border-b border-[#E2DADB] bg-[#FFFFFF] py-20 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.5, ease: EASE_EXECUTIVE }}
            className="mb-12 grid grid-cols-1 gap-6 border-b border-[#E2DADB] pb-8 md:grid-cols-12 md:items-end"
          >
            <div className="md:col-span-7">
              <div className="mb-3 flex items-center gap-3">
                <span className="h-px w-7 bg-[#5F2A35]" aria-hidden="true" />
                <span
                  className="text-[11px] uppercase tracking-[0.2em] text-[#5F2A35]"
                  style={FONT_MONO}
                >
                  Cartera corporativa
                </span>
              </div>
              <h2
                className="text-3xl font-medium leading-[1.12] tracking-[-0.02em] text-[#1E1819] sm:text-4xl"
                style={FONT_DISPLAY}
              >
                Empresas que confían su operación contable y laboral a Polo
              </h2>
            </div>
            <p className="text-[15px] leading-[1.65] text-[#63424B] md:col-span-5">
              Ocho compañías de sectores diversos —aviación, salud, tecnología,
              medios, retail y distribución— acompañadas con rigor y respuesta
              oportuna.
            </p>
          </motion.div>
        </div>

        {/* Continuous dual-row kinetic marquee */}
        <div className="polo-marquee-wrap relative mb-14 overflow-hidden border-y border-[#E2DADB] bg-[#F8F6F6] py-6">
          <div
            className="pointer-events-none absolute inset-y-0 left-0 z-10 w-12 bg-gradient-to-r from-[#F8F6F6] to-transparent sm:w-24"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute inset-y-0 right-0 z-10 w-12 bg-gradient-to-l from-[#F8F6F6] to-transparent sm:w-24"
            aria-hidden="true"
          />

          <div className="polo-marquee-left mb-4 flex w-max items-center gap-4">
            {marqueeRowA.map((client, idx) => (
              <div
                key={`rowA-${client.id}-${idx}`}
                className="flex h-[74px] w-[178px] shrink-0 items-center justify-center border border-[#E2DADB] bg-[#FFFFFF] px-4 py-2.5 sm:h-[84px] sm:w-[205px]"
              >
                <Image
                  src={client.src}
                  alt={client.alt}
                  width={402}
                  height={174}
                  loading="eager"
                  className="h-full w-full object-contain grayscale opacity-80 transition-all duration-300 hover:grayscale-0 hover:opacity-100"
                />
              </div>
            ))}
          </div>

          <div className="polo-marquee-right flex w-max items-center gap-4">
            {marqueeRowB.map((client, idx) => (
              <div
                key={`rowB-${client.id}-${idx}`}
                className="flex h-[74px] w-[178px] shrink-0 items-center justify-center border border-[#E2DADB] bg-[#FFFFFF] px-4 py-2.5 sm:h-[84px] sm:w-[205px]"
              >
                <Image
                  src={client.src}
                  alt={client.alt}
                  width={402}
                  height={174}
                  loading="eager"
                  className="h-full w-full object-contain grayscale opacity-80 transition-all duration-300 hover:grayscale-0 hover:opacity-100"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Uniform architectural 8-client grid wall */}
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
            <span
              className="text-[11px] uppercase tracking-[0.18em] text-[#63424B]"
              style={FONT_MONO}
            >
              Índice completo · 08 clientes destacados
            </span>
            <span
              className="text-[11px] text-[#63424B]"
              style={FONT_MONO}
            >
              Pase el cursor o toque para ver en color
            </span>
          </div>

          <div className="grid grid-cols-2 border-l border-t border-[#E2DADB] lg:grid-cols-4">
            {CLIENT_LOGOS.map((client, idx) => {
              const isHighlighted = highlightedClient === client.id;
              return (
                <motion.button
                  key={client.id}
                  type="button"
                  onClick={() =>
                    setHighlightedClient((prev) =>
                      prev === client.id ? null : client.id
                    )
                  }
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    duration: 0.4,
                    delay: (idx % 4) * 0.05,
                    ease: EASE_EXECUTIVE,
                  }}
                  className={`group flex flex-col justify-between border-b border-r border-[#E2DADB] bg-[#FFFFFF] p-4 text-left transition-colors hover:bg-[#F8F6F6] focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#5F2A35] sm:p-6 ${
                    isHighlighted ? 'bg-[#F8F6F6]' : ''
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="text-[10px] tracking-[0.16em] text-[#5F2A35] tabular-nums"
                      style={FONT_MONO}
                    >
                      {client.index}
                    </span>
                    <span
                      className={`h-1.5 w-1.5 transition-colors ${
                        isHighlighted
                          ? 'bg-[#3B2997]'
                          : 'bg-[#E2DADB] group-hover:bg-[#5F2A35]'
                      }`}
                      aria-hidden="true"
                    />
                  </div>

                  <div className="my-4 flex aspect-[402/174] w-full items-center justify-center bg-[#FFFFFF] p-2 sm:my-5 sm:p-3">
                    <Image
                      src={client.src}
                      alt={client.alt}
                      width={402}
                      height={174}
                      className={`h-full w-full object-contain transition-all duration-300 ${
                        isHighlighted
                          ? 'grayscale-0 opacity-100'
                          : 'grayscale opacity-75 group-hover:grayscale-0 group-hover:opacity-100'
                      }`}
                    />
                  </div>

                  <div className="border-t border-[#E2DADB] pt-3">
                    <p className="text-[13px] font-medium leading-tight text-[#1E1819]">
                      {client.name}
                    </p>
                    <p className="mt-1 text-[11px] text-[#63424B]">
                      {client.sector}
                    </p>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. SVZ-style Expandable Practice Areas Ledger + Executive Team Portrait (#F8F6F6) */}
      <section
        id="servicios"
        className="scroll-mt-20 border-b border-[#E2DADB] bg-[#F8F6F6] py-20 sm:py-28"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.5, ease: EASE_EXECUTIVE }}
            className="mb-12 grid grid-cols-1 gap-6 border-b border-[#E2DADB] pb-8 lg:grid-cols-12 lg:items-end"
          >
            <div className="lg:col-span-7">
              <div className="mb-3 flex items-center gap-3">
                <span className="h-px w-7 bg-[#5F2A35]" aria-hidden="true" />
                <span
                  className="text-[11px] uppercase tracking-[0.2em] text-[#5F2A35]"
                  style={FONT_MONO}
                >
                  Áreas de práctica
                </span>
              </div>
              <h2
                className="text-3xl font-medium leading-[1.12] tracking-[-0.02em] text-[#1E1819] sm:text-4xl lg:text-[2.65rem]"
                style={FONT_DISPLAY}
              >
                Seis líneas estructuradas con entregables y calendario claros
              </h2>
            </div>
            <p className="text-[15px] leading-[1.65] text-[#63424B] lg:col-span-5">
              Despliegue cada servicio para revisar alcance operativo, frecuencia
              de cumplimiento y añadirlo directamente a la calculadora de
              alcance mensual.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
            {/* Left accordion ledger */}
            <div className="border-t border-[#1E1819]/20 lg:col-span-7">
              {SERVICES.map((service) => {
                const isOpen = expandedService === service.id;
                const isAlliance = service.id === 'alianzas-estrategicas';
                return (
                  <div
                    key={service.id}
                    className={`border-b border-[#E2DADB] transition-colors ${
                      isOpen ? 'bg-[#FFFFFF]' : 'bg-transparent hover:bg-[#FFFFFF]/60'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedService((prev) =>
                          prev === service.id ? null : service.id
                        )
                      }
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-4 px-4 py-6 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#5F2A35] sm:px-6"
                    >
                      <div className="flex min-w-0 items-baseline gap-4 sm:gap-6">
                        <span
                          className={`shrink-0 text-xs font-semibold tracking-[0.14em] tabular-nums ${
                            isOpen ? 'text-[#3B2997]' : 'text-[#5F2A35]'
                          }`}
                          style={FONT_MONO}
                        >
                          {service.number}
                        </span>
                        <div className="min-w-0">
                          <h3
                            className="text-xl font-medium leading-tight text-[#1E1819] sm:text-2xl"
                            style={FONT_DISPLAY}
                          >
                            {service.title}
                          </h3>
                          <span
                            className="mt-1.5 inline-flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] uppercase tracking-[0.16em] text-[#63424B]"
                            style={FONT_MONO}
                          >
                            <span>{service.category}</span>
                            <span aria-hidden="true">·</span>
                            <span className="text-[#5F2A35]">{service.cadence}</span>
                          </span>
                        </div>
                      </div>

                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center border transition-colors ${
                          isOpen
                            ? 'border-[#5F2A35] bg-[#5F2A35] text-[#FFFFFF]'
                            : 'border-[#E2DADB] bg-[#FFFFFF] text-[#1E1819]'
                        }`}
                      >
                        <ChevronDown
                          className={`h-4 w-4 transition-transform duration-300 ${
                            isOpen ? 'rotate-180' : 'rotate-0'
                          }`}
                          strokeWidth={1.8}
                        />
                      </span>
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={
                            prefersReducedMotion
                              ? false
                              : { opacity: 0, height: 0 }
                          }
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.28, ease: EASE_EXECUTIVE }}
                          className="overflow-hidden"
                        >
                          <div className="border-t border-[#E2DADB] px-4 pb-7 pt-5 sm:px-6 sm:pl-[4.75rem]">
                            <p className="text-[15px] leading-[1.7] text-[#63424B]">
                              {service.summary}
                            </p>

                            <ul className="mt-5 space-y-2.5">
                              {service.deliverables.map((item) => (
                                <li
                                  key={item}
                                  className="flex items-start gap-2.5 text-[14px] leading-[1.5] text-[#1E1819]"
                                >
                                  <Check
                                    className="mt-0.5 h-4 w-4 shrink-0 text-[#5F2A35]"
                                    strokeWidth={2}
                                  />
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ul>

                            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#E2DADB] pt-4">
                              <span
                                className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.14em] text-[#3B2997]"
                                style={FONT_MONO}
                              >
                                <CalendarClock className="h-3.5 w-3.5" />
                                <span>{service.cadence}</span>
                              </span>

                              <button
                                type="button"
                                onClick={() =>
                                  handleAddServiceToCalculator(service.id)
                                }
                                className={`inline-flex items-center gap-2 px-4 py-2 text-[11px] font-medium uppercase tracking-[0.14em] transition-colors ${
                                  isAlliance
                                    ? 'bg-[#3B2997] text-[#FFFFFF] hover:bg-[#2F207A]'
                                    : 'bg-[#5F2A35] text-[#FFFFFF] hover:bg-[#481F28]'
                                }`}
                                style={FONT_MONO}
                              >
                                <span>Incluir en cotizador</span>
                                <ArrowUpRight className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>

            {/* Right sticky executive portrait */}
            <motion.aside
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.55, ease: EASE_EXECUTIVE }}
              className="lg:sticky lg:top-[102px] lg:col-span-5"
            >
              <div className="border border-[#E2DADB] bg-[#FFFFFF]">
                <div className="border-t-4 border-[#5F2A35] p-3 sm:p-4">
                  <div className="relative aspect-[924/933] w-full overflow-hidden bg-[#E2DADB]">
                    <Image
                      src="/images/propuestas/real/estudio-polo/equipo.webp"
                      alt="Ejecutivos de Estudio Contable Polo S.A.C. revisando documentación contable y financiera"
                      fill
                      sizes="(max-width: 1024px) 100vw, 42vw"
                      className="object-cover object-top"
                    />
                  </div>
                </div>

                <div className="border-t border-[#E2DADB] px-5 py-5 sm:px-6">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="text-[10px] uppercase tracking-[0.18em] text-[#3B2997]"
                      style={FONT_MONO}
                    >
                      Dirección técnica
                    </span>
                    <span
                      className="text-[10px] uppercase tracking-[0.18em] text-[#63424B]"
                      style={FONT_MONO}
                    >
                      {CONTACT.district}
                    </span>
                  </div>
                  <p
                    className="mt-2 text-xl font-medium leading-snug text-[#1E1819]"
                    style={FONT_DISPLAY}
                  >
                    Acompañamiento directo sin capas innecesarias
                  </p>
                  <p className="mt-2 text-[14px] leading-[1.6] text-[#63424B]">
                    Revisamos sus reportes y vencimientos con criterio preventivo
                    para anticipar decisiones fiscales y laborales antes de cada
                    cierre.
                  </p>
                  <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-[#E2DADB] pt-4">
                    <span
                      className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#5F2A35]"
                      style={FONT_MONO}
                    >
                      <Building2 className="h-3.5 w-3.5" />
                      <span>Oficina 414 · Av. Bolívar 524</span>
                    </span>
                  </div>
                </div>
              </div>
            </motion.aside>
          </div>

          {/* Dedicated Strategic Alliances band anchored for #alianzas */}
          <motion.div
            id="alianzas"
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.5, ease: EASE_EXECUTIVE }}
            className="mt-16 scroll-mt-24 border border-[#E2DADB] bg-[#FFFFFF]"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12">
              <div className="flex flex-col justify-between border-b border-[#E2DADB] bg-[#3B2997] p-7 text-[#FFFFFF] sm:p-9 lg:col-span-4 lg:border-b-0 lg:border-r lg:border-[#FFFFFF]/15">
                <div>
                  <div className="mb-3 flex items-center gap-2.5 text-[#FFFFFF]/85">
                    <Handshake className="h-4 w-4" strokeWidth={1.7} />
                    <span
                      className="text-[10px] uppercase tracking-[0.2em]"
                      style={FONT_MONO}
                    >
                      Alianzas estratégicas
                    </span>
                  </div>
                  <h3
                    className="text-2xl font-medium leading-tight sm:text-[1.85rem]"
                    style={FONT_DISPLAY}
                  >
                    Un solo equipo coordinador para frentes complementarios
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    handleAddServiceToCalculator('alianzas-estrategicas')
                  }
                  className="mt-7 inline-flex w-fit items-center gap-2 border border-[#FFFFFF]/40 px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.14em] text-[#FFFFFF] transition-colors hover:bg-[#FFFFFF] hover:text-[#3B2997]"
                  style={FONT_MONO}
                >
                  <span>Evaluar alianza</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-1 divide-y divide-[#E2DADB] md:grid-cols-3 md:divide-x md:divide-y-0 lg:col-span-8">
                {ALLIANCE_PILLARS.map((item) => (
                  <div key={item.index} className="p-6 sm:p-7">
                    <span
                      className="text-[11px] font-semibold tracking-[0.16em] text-[#5F2A35]"
                      style={FONT_MONO}
                    >
                      {item.index}
                    </span>
                    <h4
                      className="mt-3 text-xl font-medium leading-snug text-[#1E1819]"
                      style={FONT_DISPLAY}
                    >
                      {item.title}
                    </h4>
                    <p className="mt-2.5 text-[14px] leading-[1.65] text-[#63424B]">
                      {item.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 6. Interactive Outsourcing & Payroll Scope Calculator (#1E1819 dark slate + #5F2A35 & #3B2997 accents) */}
      <section
        id="cotizar"
        className="scroll-mt-20 border-b border-[#3A2F32] bg-[#1E1819] py-20 text-[#FFFFFF] sm:py-28"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.5, ease: EASE_EXECUTIVE }}
            className="mb-12 grid grid-cols-1 gap-6 border-b border-[#FFFFFF]/15 pb-8 md:grid-cols-12 md:items-end"
          >
            <div className="md:col-span-8">
              <div className="mb-3 flex items-center gap-3">
                <span className="h-px w-7 bg-[#E6CDB5]" aria-hidden="true" />
                <span
                  className="text-[11px] uppercase tracking-[0.2em] text-[#E6CDB5]"
                  style={FONT_MONO}
                >
                  Calculadora interactiva de alcance
                </span>
              </div>
              <h2
                className="text-3xl font-medium leading-[1.1] tracking-[-0.02em] text-[#FFFFFF] sm:text-4xl lg:text-[2.65rem]"
                style={FONT_DISPLAY}
              >
                Estime honorarios referenciales y horas dedicadas por mes
              </h2>
            </div>
            <div className="flex items-center gap-2 text-[#D9CFD2] md:col-span-4 md:justify-end">
              <FileSpreadsheet
                className="h-4 w-4 text-[#E6CDB5]"
                strokeWidth={1.6}
              />
              <span
                className="text-[11px] uppercase tracking-[0.16em] tabular-nums"
                style={FONT_MONO}
              >
                Ref. {PROPOSAL_REF}
              </span>
            </div>
          </motion.div>

          <div className="grid grid-cols-1 border border-[#FFFFFF]/16 lg:grid-cols-12">
            {/* Left controls */}
            <div className="space-y-9 bg-[#241D1F] p-6 sm:p-9 lg:col-span-7 lg:border-r lg:border-[#FFFFFF]/15">
              {/* 1. Service selection */}
              <div>
                <div className="mb-4 flex items-baseline justify-between gap-2">
                  <span
                    className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#E6CDB5]"
                    style={FONT_MONO}
                  >
                    1. Servicios requeridos
                  </span>
                  <span className="text-xs text-[#D9CFD2]">
                    {selectedServices.length}{' '}
                    {selectedServices.length === 1 ? 'activo' : 'activos'}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {SERVICES.map((svc) => {
                    const active = selectedServices.includes(svc.id);
                    return (
                      <button
                        key={svc.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => handleToggleService(svc.id)}
                        className={`flex items-center justify-between gap-3 border px-4 py-3.5 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E6CDB5] ${
                          active
                            ? 'border-[#8C4655] bg-[#5F2A35] text-[#FFFFFF]'
                            : 'border-[#FFFFFF]/14 bg-[#1E1819] text-[#D9CFD2] hover:border-[#FFFFFF]/35 hover:text-[#FFFFFF]'
                        }`}
                      >
                        <div className="min-w-0">
                          <span
                            className={`block text-[10px] tracking-[0.16em] tabular-nums ${
                              active ? 'text-[#E6CDB5]' : 'text-[#B9A8AD]'
                            }`}
                            style={FONT_MONO}
                          >
                            {svc.number} · {svc.category}
                          </span>
                          <span className="mt-1 block text-[14px] font-medium leading-tight">
                            {svc.title}
                          </span>
                        </div>
                        <span
                          className={`flex h-5 w-5 shrink-0 items-center justify-center border ${
                            active
                              ? 'border-[#E6CDB5] bg-[#3B2997] text-[#FFFFFF]'
                              : 'border-[#FFFFFF]/25 bg-transparent'
                          }`}
                          aria-hidden="true"
                        >
                          {active && (
                            <Check className="h-3.5 w-3.5" strokeWidth={2.2} />
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {calculatorNotice && (
                  <p
                    role="status"
                    className="mt-3 text-xs text-[#E6CDB5]"
                  >
                    {calculatorNotice}
                  </p>
                )}
              </div>

              {/* 2. Tax Regime */}
              <div className="border-t border-[#FFFFFF]/14 pt-8">
                <div className="mb-4 flex items-baseline justify-between gap-2">
                  <span
                    className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#E6CDB5]"
                    style={FONT_MONO}
                  >
                    2. Régimen tributario
                  </span>
                  <span className="text-xs text-[#D9CFD2]">Perú · SUNAT</span>
                </div>

                <div
                  role="radiogroup"
                  aria-label="Régimen tributario"
                  className="grid grid-cols-1 gap-2.5 sm:grid-cols-3"
                >
                  {TAX_REGIMES.map((regime) => {
                    const selected = taxRegime === regime.id;
                    return (
                      <button
                        key={regime.id}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => setTaxRegime(regime.id)}
                        className={`flex flex-col border p-4 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E6CDB5] ${
                          selected
                            ? 'border-[#7E6CE0] bg-[#3B2997] text-[#FFFFFF]'
                            : 'border-[#FFFFFF]/14 bg-[#1E1819] text-[#D9CFD2] hover:border-[#FFFFFF]/35'
                        }`}
                      >
                        <span
                          className="text-base font-semibold tracking-[0.06em]"
                          style={FONT_MONO}
                        >
                          {regime.code}
                        </span>
                        <span className="mt-1 text-[13px] font-medium text-[#FFFFFF]">
                          {regime.label}
                        </span>
                        <span
                          className={`mt-1.5 text-[11px] leading-[1.45] ${
                            selected ? 'text-[#FFFFFF]/90' : 'text-[#B9A8AD]'
                          }`}
                        >
                          {regime.detail}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3. Sliders */}
              <div className="grid grid-cols-1 gap-8 border-t border-[#FFFFFF]/14 pt-8 sm:grid-cols-2">
                {/* Vouchers 50–1,200 */}
                <div>
                  <div className="mb-3 flex items-end justify-between gap-3">
                    <div>
                      <label
                        htmlFor="polo-vouchers"
                        className="block text-[11px] font-medium uppercase tracking-[0.16em] text-[#E6CDB5]"
                        style={FONT_MONO}
                      >
                        3. Comprobantes / mes
                      </label>
                      <span className="mt-1 block text-xs text-[#B9A8AD]">
                        Compras y ventas
                      </span>
                    </div>
                    <span
                      className="border border-[#FFFFFF]/20 bg-[#1E1819] px-3 py-1.5 text-lg font-semibold leading-none text-[#FFFFFF] tabular-nums"
                      style={FONT_MONO}
                    >
                      {voucherCount.toLocaleString('es-PE')}
                    </span>
                  </div>

                  <input
                    id="polo-vouchers"
                    type="range"
                    min={50}
                    max={1200}
                    step={10}
                    value={voucherCount}
                    onChange={(event) => setVoucherCount(Number(event.target.value))}
                    className="polo-range mt-2 w-full"
                    style={{
                      background: `linear-gradient(to right, #5F2A35 0%, #5F2A35 ${voucherPct}%, #44393D ${voucherPct}%, #44393D 100%)`,
                    }}
                  />
                  <div
                    className="mt-2 flex justify-between text-[10px] text-[#B9A8AD] tabular-nums"
                    style={FONT_MONO}
                  >
                    <span>50</span>
                    <span>400</span>
                    <span>800</span>
                    <span>1,200</span>
                  </div>
                </div>

                {/* Headcount 1–80 */}
                <div>
                  <div className="mb-3 flex items-end justify-between gap-3">
                    <div>
                      <label
                        htmlFor="polo-headcount"
                        className="block text-[11px] font-medium uppercase tracking-[0.16em] text-[#E6CDB5]"
                        style={FONT_MONO}
                      >
                        4. Planilla (personas)
                      </label>
                      <span className="mt-1 block text-xs text-[#B9A8AD]">
                        {payrollActive
                          ? 'Planilla activa'
                          : 'Se activa al deslizar'}
                      </span>
                    </div>
                    <span
                      className="border border-[#FFFFFF]/20 bg-[#1E1819] px-3 py-1.5 text-lg font-semibold leading-none text-[#FFFFFF] tabular-nums"
                      style={FONT_MONO}
                    >
                      {headcount}
                    </span>
                  </div>

                  <input
                    id="polo-headcount"
                    type="range"
                    min={1}
                    max={80}
                    step={1}
                    value={headcount}
                    onChange={(event) => {
                      const next = Number(event.target.value);
                      setHeadcount(next);
                      if (!selectedServices.includes('outsourcing-planillas')) {
                        setSelectedServices((current) => [
                          ...current,
                          'outsourcing-planillas',
                        ]);
                        setCalculatorNotice(null);
                      }
                    }}
                    className="polo-range polo-range-indigo mt-2 w-full"
                    style={{
                      background: `linear-gradient(to right, #3B2997 0%, #3B2997 ${headcountPct}%, #44393D ${headcountPct}%, #44393D 100%)`,
                    }}
                  />
                  <div
                    className="mt-2 flex justify-between text-[10px] text-[#B9A8AD] tabular-nums"
                    style={FONT_MONO}
                  >
                    <span>1</span>
                    <span>25</span>
                    <span>50</span>
                    <span>80</span>
                  </div>
                </div>
              </div>

              {/* Copyable / Printable preview sheet */}
              <div className="border-t border-[#FFFFFF]/14 pt-7">
                <div className="mb-2.5 flex items-center justify-between gap-2">
                  <span
                    className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#E6CDB5]"
                    style={FONT_MONO}
                  >
                    Hoja de solicitud preparada
                  </span>
                  <button
                    type="button"
                    onClick={handlePrintSheet}
                    className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.15em] text-[#D9CFD2] underline decoration-[#FFFFFF]/25 underline-offset-4 transition-colors hover:text-[#FFFFFF]"
                    style={FONT_MONO}
                  >
                    <Printer className="h-3.5 w-3.5" />
                    <span>Imprimir hoja</span>
                  </button>
                </div>
                <pre
                  className="overflow-x-auto whitespace-pre-wrap break-words border border-[#FFFFFF]/12 bg-[#1E1819] p-4 text-[12px] leading-[1.6] text-[#EDE4E6]"
                  style={FONT_MONO}
                >
                  {proposalSheet}
                </pre>
              </div>
            </div>

            {/* Right crisp white executive dossier output */}
            <div className="flex flex-col justify-between bg-[#FFFFFF] p-6 text-[#1E1819] sm:p-9 lg:col-span-5">
              <div>
                <div className="flex items-center justify-between border-b border-[#E2DADB] pb-4">
                  <span
                    className="bg-[#3B2997] px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.18em] text-[#FFFFFF]"
                    style={FONT_MONO}
                  >
                    Alcance sugerido
                  </span>
                  <span
                    className="text-[10px] uppercase tracking-[0.16em] text-[#63424B] tabular-nums"
                    style={FONT_MONO}
                  >
                    {estimate.regime.code} · {PROPOSAL_REF}
                  </span>
                </div>

                <motion.div
                  key={estimate.tierName}
                  initial={prefersReducedMotion ? false : { opacity: 0.7, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, ease: EASE_EXECUTIVE }}
                >
                  <h3
                    className="mt-5 text-3xl font-medium leading-[1.12] text-[#1E1819]"
                    style={FONT_DISPLAY}
                  >
                    {estimate.tierName}
                  </h3>
                  <p className="mt-2.5 text-[14px] leading-[1.65] text-[#63424B]">
                    {estimate.tierDescription}
                  </p>
                </motion.div>

                {/* Referential fee range */}
                <div className="mt-6 border-t-4 border-[#5F2A35] bg-[#F8F6F6] p-5">
                  <p
                    className="text-[10px] uppercase tracking-[0.18em] text-[#5F2A35]"
                    style={FONT_MONO}
                  >
                    Rango mensual referencial
                  </p>
                  <p
                    className="mt-2 text-2xl font-semibold tracking-tight text-[#1E1819] tabular-nums sm:text-[1.85rem]"
                    style={FONT_MONO}
                  >
                    {formatPEN(estimate.minFee)} – {formatPEN(estimate.maxFee)}
                  </p>
                  <p className="mt-1.5 text-[12px] text-[#63424B]">
                    Expresado en soles. Sujeto a validación documental y tipo de
                    operación.
                  </p>
                </div>

                <div className="mt-4 grid grid-cols-2 border border-[#E2DADB]">
                  <div className="border-r border-[#E2DADB] p-4">
                    <span
                      className="block text-[10px] uppercase tracking-[0.16em] text-[#63424B]"
                      style={FONT_MONO}
                    >
                      Equipo dedicado
                    </span>
                    <span
                      className="mt-1.5 block text-xl font-semibold text-[#1E1819] tabular-nums"
                      style={FONT_MONO}
                    >
                      {estimate.teamHours} h/mes
                    </span>
                  </div>
                  <div className="p-4">
                    <span
                      className="block text-[10px] uppercase tracking-[0.16em] text-[#63424B]"
                      style={FONT_MONO}
                    >
                      Servicios
                    </span>
                    <span
                      className="mt-1.5 block text-xl font-semibold text-[#3B2997] tabular-nums"
                      style={FONT_MONO}
                    >
                      {estimate.selectedServices.length} / 6
                    </span>
                  </div>
                </div>

                <div className="mt-6">
                  <p
                    className="mb-3 text-[10px] uppercase tracking-[0.18em] text-[#63424B]"
                    style={FONT_MONO}
                  >
                    Entregables clave incluidos
                  </p>
                  <ul className="space-y-2.5">
                    {estimate.deliverables.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 text-[13px] leading-[1.5] text-[#1E1819]"
                      >
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#5F2A35]"
                          strokeWidth={2}
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-5 border-t border-[#E2DADB] pt-4">
                  <span
                    className="text-[10px] uppercase tracking-[0.16em] text-[#63424B]"
                    style={FONT_MONO}
                  >
                    Cadencia de seguimiento
                  </span>
                  <p className="mt-1 text-[13px] font-medium text-[#1E1819]">
                    {estimate.cadence}
                  </p>
                </div>
              </div>

              <div className="mt-7 space-y-2.5 border-t border-[#E2DADB] pt-6">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full items-center justify-center gap-2 bg-[#5F2A35] px-5 py-3.5 text-[12px] font-medium uppercase tracking-[0.13em] text-[#FFFFFF] transition-colors hover:bg-[#481F28]"
                  style={FONT_MONO}
                >
                  <MessageCircle className="h-4 w-4" strokeWidth={1.8} />
                  <span>Enviar solicitud por WhatsApp</span>
                </a>

                <a
                  href={mailtoHref}
                  className="flex w-full items-center justify-center gap-2 border border-[#3B2997] bg-[#3B2997] px-5 py-3 text-[11px] font-medium uppercase tracking-[0.13em] text-[#FFFFFF] transition-colors hover:bg-[#2F207A]"
                  style={FONT_MONO}
                >
                  <Mail className="h-3.5 w-3.5" strokeWidth={1.8} />
                  <span>Enviar a {CONTACT.email}</span>
                </a>

                <button
                  type="button"
                  onClick={() => handleCopy(proposalSheet, 'brief')}
                  className="flex w-full items-center justify-center gap-2 border border-[#E2DADB] bg-[#F8F6F6] px-5 py-3 text-[11px] font-medium uppercase tracking-[0.13em] text-[#1E1819] transition-colors hover:border-[#5F2A35] hover:text-[#5F2A35]"
                  style={FONT_MONO}
                >
                  {copiedKey === 'brief' ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#3B2997]" strokeWidth={2.2} />
                      <span>Ficha copiada al portapapeles</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" strokeWidth={1.7} />
                      <span>Copiar ficha ({PROPOSAL_REF})</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Executive Contact, Pueblo Libre Map Block & White/Burgundy Footer */}
      <section
        id="contacto"
        className="scroll-mt-20 border-b border-[#E2DADB] bg-[#F8F6F6] py-20 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.5, ease: EASE_EXECUTIVE }}
            className="grid grid-cols-1 border border-[#E2DADB] bg-[#FFFFFF] lg:grid-cols-12"
          >
            {/* Left contact dossier */}
            <div className="flex flex-col justify-between border-b border-[#E2DADB] p-6 sm:p-10 lg:col-span-5 lg:border-b-0 lg:border-r">
              <div>
                <div className="mb-3 flex items-center gap-3">
                  <span className="h-px w-7 bg-[#5F2A35]" aria-hidden="true" />
                  <span
                    className="text-[11px] uppercase tracking-[0.2em] text-[#5F2A35]"
                    style={FONT_MONO}
                  >
                    Contacto ejecutivo
                  </span>
                </div>
                <h2
                  className="text-3xl font-medium leading-[1.12] tracking-[-0.02em] text-[#1E1819] sm:text-[2.15rem]"
                  style={FONT_DISPLAY}
                >
                  Conversemos en Pueblo Libre o por correo directo
                </h2>
                <p className="mt-4 text-[15px] leading-[1.65] text-[#63424B]">
                  Coordine una reunión breve para revisar sus libros, planillas o
                  requerimientos tributarios con absoluta reserva profesional.
                </p>

                <dl className="mt-8 divide-y divide-[#E2DADB] border-y border-[#E2DADB]">
                  <div className="py-4">
                    <dt
                      className="text-[10px] uppercase tracking-[0.18em] text-[#63424B]"
                      style={FONT_MONO}
                    >
                      Dirección
                    </dt>
                    <dd className="mt-1.5 text-[15px] font-medium text-[#1E1819]">
                      {CONTACT.address}
                    </dd>
                  </div>

                  <div className="py-4">
                    <dt
                      className="text-[10px] uppercase tracking-[0.18em] text-[#63424B]"
                      style={FONT_MONO}
                    >
                      Teléfono / WhatsApp
                    </dt>
                    <dd className="mt-1.5 flex items-center gap-3">
                      <a
                        href={CONTACT.phoneHref}
                        className="text-[17px] font-semibold text-[#5F2A35] underline decoration-[#5F2A35]/35 underline-offset-4 transition-colors hover:text-[#3B2997] tabular-nums"
                        style={FONT_MONO}
                      >
                        {CONTACT.phone}
                      </a>
                    </dd>
                  </div>

                  <div className="py-4">
                    <dt
                      className="text-[10px] uppercase tracking-[0.18em] text-[#63424B]"
                      style={FONT_MONO}
                    >
                      Correo corporativo
                    </dt>
                    <dd className="mt-1.5 flex flex-col gap-1">
                      <a
                        href={`mailto:${CONTACT.email}`}
                        className="break-all text-[15px] font-medium text-[#1E1819] underline decoration-[#5F2A35]/35 underline-offset-4 transition-colors hover:text-[#5F2A35]"
                      >
                        {CONTACT.email}
                      </a>
                      <a
                        href={`mailto:${CONTACT.altEmail}`}
                        className="break-all text-[13px] text-[#63424B] transition-colors hover:text-[#1E1819]"
                      >
                        Alternativo: {CONTACT.altEmail}
                      </a>
                    </dd>
                  </div>

                  <div className="py-4">
                    <dt
                      className="text-[10px] uppercase tracking-[0.18em] text-[#63424B]"
                      style={FONT_MONO}
                    >
                      Sitio institucional
                    </dt>
                    <dd className="mt-1.5">
                      <a
                        href={CONTACT.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#3B2997] underline decoration-[#3B2997]/35 underline-offset-4 transition-colors hover:text-[#5F2A35]"
                      >
                        <span>{CONTACT.websiteLabel}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="mt-7 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                <a
                  href={CONTACT.phoneHref}
                  className="inline-flex items-center justify-center gap-2 bg-[#5F2A35] px-4 py-3 text-[11px] font-medium uppercase tracking-[0.13em] text-[#FFFFFF] transition-colors hover:bg-[#481F28] tabular-nums"
                  style={FONT_MONO}
                >
                  <Phone className="h-3.5 w-3.5" />
                  <span>Llamar ahora</span>
                </a>
                <button
                  type="button"
                  onClick={() => handleCopy(CONTACT.email, 'email')}
                  className="inline-flex items-center justify-center gap-2 border border-[#E2DADB] bg-[#F8F6F6] px-4 py-3 text-[11px] font-medium uppercase tracking-[0.13em] text-[#1E1819] transition-colors hover:border-[#3B2997] hover:text-[#3B2997]"
                  style={FONT_MONO}
                >
                  {copiedKey === 'email' ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#3B2997]" strokeWidth={2.2} />
                      <span>Correo copiado</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" strokeWidth={1.7} />
                      <span>Copiar correo</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Right Pueblo Libre schematic map block */}
            <div className="lg:col-span-7">
              <PuebloLibreMapBlock />
            </div>
          </motion.div>
        </div>
      </section>

      {/* White & Burgundy Footer with pb-28 clearance for floating bar */}
      <footer className="bg-[#FFFFFF]">
        <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-col items-start gap-3">
              <div className="border border-[#E2DADB] bg-[#FFFFFF] p-3">
                <Image
                  src="/images/propuestas/real/estudio-polo/logo.png"
                  alt="Logo oficial de Estudio Contable Polo S.A.C."
                  width={590}
                  height={157}
                  className="h-10 w-auto max-w-[230px] object-contain object-left sm:h-11 sm:max-w-none"
                />
              </div>
              <p className="text-[13px] text-[#63424B]">{CONTACT.fullAddress}</p>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => handleNavClick(link.href)}
                  className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#63424B] transition-colors hover:text-[#5F2A35]"
                  style={FONT_MONO}
                >
                  {link.label}
                </a>
              ))}
              <a
                href={CONTACT.phoneHref}
                className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#3B2997] tabular-nums transition-colors hover:text-[#5F2A35]"
                style={FONT_MONO}
              >
                {CONTACT.phone}
              </a>
            </div>
          </div>
        </div>

        {/* Burgundy bottom strip with pb-28 clearance for floating bar */}
        <div className="bg-[#5F2A35] pb-28 pt-6 text-[#FFFFFF] sm:pb-28">
          <div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 sm:px-8 md:flex-row md:items-center md:justify-between">
            <p
              className="text-[11px] uppercase tracking-[0.18em] text-[#E6CDB5]"
              style={FONT_MONO}
            >
              {CONTACT.motto}
            </p>
            <p className="text-[12px] leading-[1.6] text-[#EDE4E6]">
              © {new Date().getFullYear()} {CONTACT.company} · Propuesta visual
              preparada para Pueblo Libre · Contacto:{' '}
              <a
                href={`mailto:${CONTACT.portfolioEmail}`}
                className="text-[#FFFFFF] underline decoration-[#E6CDB5]/60 underline-offset-4 transition-colors hover:text-[#E6CDB5]"
              >
                {CONTACT.portfolioEmail}
              </a>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
