'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowDownRight,
  ArrowUpRight,
  Check,
  Clock,
  Copy,
  FileSpreadsheet,
  Mail,
  MapPin,
  Menu,
  Phone,
  Scale,
  ShieldCheck,
  X,
} from 'lucide-react';

type ModuleId = 'outsourcing' | 'planillas' | 'regularizacion';
type VoucherTierId = 'hasta-80' | '81-250' | '251-600';

interface ServiceItem {
  number: string;
  title: string;
  category: string;
  summary: string;
  deliverables: readonly string[];
  linkedModule?: ModuleId;
}

interface ModuleOption {
  id: ModuleId;
  label: string;
  shortLabel: string;
  description: string;
}

interface VoucherTier {
  id: VoucherTierId;
  label: string;
  detail: string;
  baseHours: number;
  regularizationHours: number;
  weight: number;
}

interface PrincipleItem {
  number: string;
  title: string;
  description: string;
  iconKey: 'honestidad' | 'orden' | 'respuesta';
}

interface CalculatorResult {
  tierName: string;
  tierSubtitle: string;
  hoursSaved: number;
  reviewCadence: string;
  deliverables: string[];
  activeModuleLabels: string[];
  voucherLabel: string;
  includesPayroll: boolean;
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

const INQUIRY_CODE = 'POL-PL-312';

const CONTACT = {
  company: 'Estudio Contable Polo S.A.C.',
  shortName: 'Estudio Polo',
  address: 'Av. Bolívar N.° 524 Ofic. 414, Pueblo Libre, Lima',
  shortAddress: 'Av. Bolívar N.° 524 Ofic. 414',
  district: 'Pueblo Libre',
  phone: '936 498 266',
  phoneHref: 'tel:+51936498266',
  email: 'jpolo@estudiopolo.com',
  altEmail: 'estudiopolo@gmail.com',
  website: 'https://estudiopolo.com',
  websiteLabel: 'estudiopolo.com',
  portfolioEmail: 'gatodurmiendo1342@gmail.com',
} as const;

const NAV_LINKS = [
  { href: '#servicios', label: 'Servicios' },
  { href: '#calculadora', label: 'Calculadora' },
  { href: '#contacto', label: 'Contacto' },
] as const;

const SERVICES: readonly ServiceItem[] = [
  {
    number: '01',
    title: 'Outsourcing contable',
    category: 'Gestión mensual',
    summary:
      'Registro integral de operaciones, cierres mensuales y estados financieros claros para la toma de decisiones gerenciales.',
    deliverables: [
      'Libros electrónicos y registros de compras y ventas',
      'Conciliaciones bancarias y control de cuentas',
      'Estados financieros periódicos para gerencia',
    ],
    linkedModule: 'outsourcing',
  },
  {
    number: '02',
    title: 'Outsourcing de planillas',
    category: 'Gestión laboral',
    summary:
      'Administración ordenada de remuneraciones, beneficios sociales y obligaciones ante SUNAT, AFP y ESSALUD.',
    deliverables: [
      'Cálculo mensual de boletas y aportes de ley',
      'Liquidaciones, vacaciones, CTS y gratificaciones',
      'Control de T-Registro y declaración PLAME',
    ],
    linkedModule: 'planillas',
  },
  {
    number: '03',
    title: 'Asesorías tributarias y laborales',
    category: 'Consultoría',
    summary:
      'Criterio técnico preventivo para cumplir la normativa peruana vigente y reducir contingencias en fiscalizaciones.',
    deliverables: [
      'Absolución de consultas tributarias y laborales',
      'Revisión preventiva de contratos y deducciones',
      'Acompañamiento ante requerimientos formales',
    ],
  },
  {
    number: '04',
    title: 'Revisión y actualización contable',
    category: 'Regularización',
    summary:
      'Diagnóstico y puesta al día de períodos pendientes o inconsistencias en libros, saldos y declaraciones anteriores.',
    deliverables: [
      'Auditoría documental de ejercicios anteriores',
      'Rectificación ordenada de inconsistencias',
      'Conciliación inicial para retomar el control',
    ],
    linkedModule: 'regularizacion',
  },
  {
    number: '05',
    title: 'Declaraciones juradas',
    category: 'Cumplimiento fiscal',
    summary:
      'Preparación, validación y presentación puntual de declaraciones mensuales y anuales según cronograma tributario.',
    deliverables: [
      'Determinación mensual de IGV y pago a cuenta',
      'Declaración jurada anual del impuesto a la renta',
      'Archivo sustentatorio listo para revisión',
    ],
  },
  {
    number: '06',
    title: 'Alianzas estratégicas',
    category: 'Respaldo integral',
    summary:
      'Articulación profesional con especialistas afines para resolver requerimientos legales, societarios o financieros complementarios.',
    deliverables: [
      'Coordinación con soporte legal y corporativo',
      'Acompañamiento en procesos de reorganización',
      'Un solo punto de contacto ejecutivo',
    ],
  },
];

const MODULES: readonly ModuleOption[] = [
  {
    id: 'outsourcing',
    label: 'Outsourcing contable',
    shortLabel: 'Contable',
    description: 'Cierre mensual, libros y estados financieros.',
  },
  {
    id: 'planillas',
    label: 'Planillas',
    shortLabel: 'Planillas',
    description: 'Boletas, PLAME, aportes y beneficios sociales.',
  },
  {
    id: 'regularizacion',
    label: 'Regularización',
    shortLabel: 'Regularización',
    description: 'Revisión y actualización de períodos pendientes.',
  },
];

const VOUCHER_TIERS: readonly VoucherTier[] = [
  {
    id: 'hasta-80',
    label: 'Hasta 80',
    detail: 'Operación acotada',
    baseHours: 8,
    regularizationHours: 6,
    weight: 1,
  },
  {
    id: '81-250',
    label: '81–250',
    detail: 'Pyme en crecimiento',
    baseHours: 16,
    regularizationHours: 12,
    weight: 2,
  },
  {
    id: '251-600',
    label: '251–600',
    detail: 'Operación consolidada',
    baseHours: 28,
    regularizationHours: 18,
    weight: 3,
  },
];

const PRINCIPLES: readonly PrincipleItem[] = [
  {
    number: 'I',
    title: 'Honestidad',
    description:
      'Criterios transparentes en cada observación contable, sin ofrecer soluciones improvisadas ni ocultar riesgos fiscales.',
    iconKey: 'honestidad',
  },
  {
    number: 'II',
    title: 'Orden',
    description:
      'Documentación estructurada, conciliaciones al día y trazabilidad clara para que su empresa tenga visibilidad real en todo momento.',
    iconKey: 'orden',
  },
  {
    number: 'III',
    title: 'Respuesta oportuna',
    description:
      'Seguimiento cercano de vencimientos y consultas ejecutivas para decidir antes del cierre, nunca después de la multa.',
    iconKey: 'respuesta',
  },
];

const EASE_CURVE = [0.22, 1, 0.36, 1] as const;

function computeEstimate(
  selectedModules: readonly ModuleId[],
  voucherTierId: VoucherTierId,
  staffCount: number
): CalculatorResult {
  const voucher =
    VOUCHER_TIERS.find((item) => item.id === voucherTierId) ?? VOUCHER_TIERS[1];
  const hasOutsourcing = selectedModules.includes('outsourcing');
  const hasPayroll = selectedModules.includes('planillas');
  const hasRegularization = selectedModules.includes('regularizacion');

  const safeStaff = Math.min(50, Math.max(1, Math.round(staffCount)));

  let hoursSaved = 0;
  let complexity = voucher.weight;

  if (hasOutsourcing) {
    hoursSaved += voucher.baseHours;
    complexity += 1;
  }

  if (hasPayroll) {
    hoursSaved += 4 + Math.ceil(safeStaff * 0.65);
    complexity += safeStaff >= 25 ? 2 : 1;
  }

  if (hasRegularization) {
    hoursSaved += voucher.regularizationHours;
    complexity += 1;
  }

  let tierName = 'Orden Esencial';
  let tierSubtitle =
    'Acompañamiento focalizado para mantener cumplimiento al día con reportes claros.';
  let reviewCadence = 'Cierre y validación mensual';

  if (complexity >= 6 || (hasOutsourcing && hasPayroll && hasRegularization)) {
    tierName = 'Dirección Patrimonial';
    tierSubtitle =
      'Cobertura integral para empresas con alto movimiento documental, planilla activa y regularización.';
    reviewCadence = 'Seguimiento quincenal y comité mensual';
  } else if (complexity >= 4) {
    tierName = 'Gestión Empresarial';
    tierSubtitle =
      'Esquema equilibrado para pymes que requieren orden contable, control laboral y lectura gerencial.';
    reviewCadence = 'Cierre mensual con revisión ejecutiva';
  } else if (complexity === 3) {
    tierName = 'Soporte Ejecutivo';
    tierSubtitle =
      'Supervisión precisa orientada a estabilidad tributaria y orden documental.';
    reviewCadence = 'Cierre y entrega mensual';
  }

  const deliverables: string[] = [];

  if (hasOutsourcing) {
    deliverables.push(
      `Registro y validación de hasta ${voucher.label === 'Hasta 80' ? '80' : voucher.label.split('–')[1]} comprobantes mensuales`,
      'Conciliación bancaria y control de libros electrónicos',
      'Presentación de declaraciones juradas mensuales (IGV–Renta)',
      voucher.weight >= 2
        ? 'Estados financieros y resumen ejecutivo para gerencia'
        : 'Reporte mensual de resultados e impuestos por pagar'
    );
  }

  if (hasPayroll) {
    deliverables.push(
      `Administración mensual de planilla para ${safeStaff} ${safeStaff === 1 ? 'colaborador' : 'colaboradores'}`,
      'Cálculo de boletas, aportes AFP/ONP, ESSALUD y PLAME',
      'Provisión de beneficios sociales (vacaciones, CTS y gratificaciones)'
    );
  }

  if (hasRegularization) {
    deliverables.push(
      'Diagnóstico documental de períodos observados o pendientes',
      'Cuadre de saldos contables y propuesta de rectificatorias',
      'Hoja de ruta para dejar el ejercicio listo para declaraciones'
    );
  }

  const activeModuleLabels = MODULES.filter((mod) =>
    selectedModules.includes(mod.id)
  ).map((mod) => mod.label);

  return {
    tierName,
    tierSubtitle,
    hoursSaved,
    reviewCadence,
    deliverables,
    activeModuleLabels,
    voucherLabel: voucher.label,
    includesPayroll: hasPayroll,
  };
}

function buildInquiryBrief(
  result: CalculatorResult,
  staffCount: number
): string {
  const safeStaff = Math.min(50, Math.max(1, Math.round(staffCount)));
  const lines = [
    `Referencia: ${INQUIRY_CODE}`,
    `Destinatario: ${CONTACT.company} (${CONTACT.district})`,
    `Servicios solicitados: ${result.activeModuleLabels.join(', ')}`,
    `Comprobantes mensuales: ${result.voucherLabel}`,
    `Planilla considerada: ${result.includesPayroll ? `${safeStaff} ${safeStaff === 1 ? 'colaborador' : 'colaboradores'}` : 'No incluida en esta consulta'}`,
    `Alcance referencial: ${result.tierName}`,
    `Ahorro operativo estimado: ${result.hoursSaved} horas/mes`,
    `Frecuencia sugerida: ${result.reviewCadence}`,
    '',
    'Solicito coordinar una reunión breve para validar documentación y propuesta formal.',
  ];
  return lines.join('\n');
}

function copyTextSafely(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    return navigator.clipboard
      .writeText(text)
      .then(() => true)
      .catch(() => fallbackCopy(text));
  }
  return Promise.resolve(fallbackCopy(text));
}

function fallbackCopy(text: string): boolean {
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

function renderPrincipleIcon(key: PrincipleItem['iconKey']) {
  if (key === 'honestidad') {
    return <ShieldCheck className="h-5 w-5" strokeWidth={1.5} />;
  }
  if (key === 'orden') {
    return <Scale className="h-5 w-5" strokeWidth={1.5} />;
  }
  return <Clock className="h-5 w-5" strokeWidth={1.5} />;
}

export function EstudioPoloProposal() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedModules, setSelectedModules] = useState<ModuleId[]>([
    'outsourcing',
    'planillas',
  ]);
  const [voucherTier, setVoucherTier] = useState<VoucherTierId>('81-250');
  const [staffCount, setStaffCount] = useState<number>(12);
  const [moduleNotice, setModuleNotice] = useState<string | null>(null);
  const [copiedState, setCopiedState] = useState<'brief' | 'email' | null>(null);

  const estimate = useMemo(
    () => computeEstimate(selectedModules, voucherTier, staffCount),
    [selectedModules, voucherTier, staffCount]
  );

  const inquiryBrief = useMemo(
    () => buildInquiryBrief(estimate, staffCount),
    [estimate, staffCount]
  );

  const mailtoInquiryHref = useMemo(() => {
    const subject = encodeURIComponent(
      `Consulta de alcance (${INQUIRY_CODE}) — ${estimate.tierName}`
    );
    const body = encodeURIComponent(inquiryBrief);
    return `mailto:${CONTACT.email}?subject=${subject}&body=${body}`;
  }, [estimate.tierName, inquiryBrief]);

  const sliderProgress = ((staffCount - 1) / 49) * 100;

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  const handleToggleModule = useCallback((id: ModuleId) => {
    setSelectedModules((current) => {
      const exists = current.includes(id);
      if (exists && current.length === 1) {
        setModuleNotice('Mantenga al menos un servicio activo para calcular su alcance.');
        return current;
      }
      setModuleNotice(null);
      return exists ? current.filter((item) => item !== id) : [...current, id];
    });
  }, []);

  const handleJumpToModule = useCallback((id: ModuleId) => {
    setSelectedModules((current) =>
      current.includes(id) ? current : [...current, id]
    );
    setModuleNotice(null);
    if (typeof document !== 'undefined') {
      const target = document.getElementById('calculadora');
      target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleCopy = useCallback(
    async (value: string, key: 'brief' | 'email') => {
      const ok = await copyTextSafely(value);
      if (ok) {
        setCopiedState(key);
        window.setTimeout(() => {
          setCopiedState((prev) => (prev === key ? null : prev));
        }, 2200);
      }
    },
    []
  );

  const hasPayroll = selectedModules.includes('planillas');

  return (
    <div
      className="min-h-screen w-full overflow-x-clip bg-[#F4EFE6] text-[#33251B] selection:bg-[#33251B] selection:text-[#F4EFE6]"
      style={FONT_BODY}
    >
      {/* Top classic masthead / sticky navbar */}
      <header className="sticky top-0 z-40 border-b border-[#33251B]/15 bg-[#F4EFE6]/95 backdrop-blur-md">
        <div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between px-5 sm:px-8">
          <a
            href="#inicio"
            className="flex items-center gap-3 whitespace-nowrap focus:outline-none focus-visible:ring-1 focus-visible:ring-[#8F5A38]"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center border border-[#33251B] bg-[#33251B] text-[#F4EFE6]">
              <span
                className="text-sm font-semibold tracking-wider"
                style={FONT_DISPLAY}
              >
                EP
              </span>
            </span>
            <span className="flex flex-col leading-none">
              <span
                className="text-lg font-semibold tracking-[-0.01em] text-[#33251B]"
                style={FONT_DISPLAY}
              >
                Estudio Polo
              </span>
              <span
                className="mt-1 hidden text-[10px] uppercase tracking-[0.2em] text-[#5A554E] sm:block"
                style={FONT_MONO}
              >
                Contable S.A.C. · Pueblo Libre
              </span>
            </span>
          </a>

          <nav
            aria-label="Navegación principal"
            className="hidden items-center gap-8 md:flex"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-[13px] font-medium tracking-[0.04em] text-[#5A554E] transition-colors hover:text-[#33251B]"
              >
                {link.label}
              </a>
            ))}
            <span className="h-4 w-px bg-[#33251B]/20" aria-hidden="true" />
            <a
              href={CONTACT.phoneHref}
              className="flex items-center gap-2 border border-[#33251B] px-4 py-2 text-[11px] font-medium tracking-[0.14em] uppercase text-[#33251B] transition-colors hover:bg-[#33251B] hover:text-[#F4EFE6]"
              style={FONT_MONO}
            >
              <Phone className="h-3.5 w-3.5" strokeWidth={1.6} />
              <span className="tabular-nums">{CONTACT.phone}</span>
            </a>
          </nav>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((open) => !open)}
            className="flex h-11 w-11 items-center justify-center border border-[#33251B]/25 text-[#33251B] transition-colors hover:bg-[#33251B]/5 md:hidden"
            aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={mobileMenuOpen}
            aria-controls="estudio-polo-mobile-menu"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" strokeWidth={1.6} />
            ) : (
              <Menu className="h-5 w-5" strokeWidth={1.6} />
            )}
          </button>
        </div>

        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.nav
              id="estudio-polo-mobile-menu"
              aria-label="Menú móvil"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.24, ease: EASE_CURVE }}
              className="overflow-hidden border-t border-[#33251B]/15 bg-[#F4EFE6] md:hidden"
            >
              <div className="flex flex-col px-5 py-4">
                {NAV_LINKS.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-between border-b border-[#33251B]/10 py-3.5 text-base font-medium text-[#33251B]"
                    style={FONT_DISPLAY}
                  >
                    <span>{link.label}</span>
                    <ArrowUpRight className="h-4 w-4 text-[#8F5A38]" />
                  </a>
                ))}
                <div className="mt-4 flex flex-col gap-2.5 pt-1 text-xs text-[#5A554E]">
                  <a
                    href={CONTACT.phoneHref}
                    className="flex items-center gap-2.5 border border-[#33251B] bg-[#33251B] px-4 py-3 text-[11px] uppercase tracking-[0.14em] text-[#F4EFE6]"
                    style={FONT_MONO}
                  >
                    <Phone className="h-3.5 w-3.5" />
                    <span className="tabular-nums">{CONTACT.phone}</span>
                  </a>
                  <a
                    href={`mailto:${CONTACT.email}`}
                    className="flex items-center gap-2.5 border border-[#33251B]/25 px-4 py-3 text-[#33251B]"
                  >
                    <Mail className="h-3.5 w-3.5 shrink-0 text-[#8F5A38]" />
                    <span className="truncate">{CONTACT.email}</span>
                  </a>
                </div>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>

      {/* Hero: Dignified walnut-and-linen editorial stage */}
      <section
        id="inicio"
        className="w-full border-b border-[#33251B]/20 bg-[#33251B] text-[#F4EFE6]"
      >
        <div className="mx-auto grid max-w-6xl grid-cols-1 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: EASE_CURVE }}
            className="flex flex-col justify-between px-5 py-12 sm:px-8 sm:py-16 lg:col-span-6 lg:border-r lg:border-[#F4EFE6]/15 lg:py-20 lg:pr-12"
          >
            <div>
              <div className="mb-7 flex items-center gap-3">
                <span className="h-px w-8 bg-[#C89B75]" aria-hidden="true" />
                <span
                  className="text-[11px] uppercase tracking-[0.2em] text-[#D4AC86]"
                  style={FONT_MONO}
                >
                  Despacho contable · {CONTACT.district}
                </span>
              </div>

              <h1
                className="text-[2.2rem] font-medium leading-[1.08] tracking-[-0.02em] text-[#F4EFE6] sm:text-5xl lg:text-[3.4rem]"
                style={FONT_DISPLAY}
              >
                Respaldo contable con criterio y honestidad
              </h1>

              <p className="mt-6 max-w-xl text-[15px] leading-[1.7] text-[#DDD5C7] sm:text-base">
                En {CONTACT.company} acompañamos a empresas y pymes desde
                nuestra oficina en{' '}
                <span className="text-[#F4EFE6]">{CONTACT.shortAddress}</span>,{' '}
                {CONTACT.district}, en outsourcing contable, planillas,
                declaraciones juradas y asesoría tributaria y laboral.
              </p>

              <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
                <a
                  href="#calculadora"
                  className="inline-flex items-center justify-center gap-2.5 border border-[#C89B75] bg-[#8F5A38] px-6 py-3.5 text-[12px] font-medium uppercase tracking-[0.14em] text-[#F4EFE6] transition-colors hover:bg-[#A06742]"
                  style={FONT_MONO}
                >
                  <span>Calcular alcance</span>
                  <ArrowDownRight className="h-4 w-4" strokeWidth={1.7} />
                </a>
                <a
                  href="#servicios"
                  className="inline-flex items-center justify-center gap-2 border border-[#F4EFE6]/30 px-6 py-3.5 text-[12px] font-medium uppercase tracking-[0.14em] text-[#F4EFE6] transition-colors hover:border-[#F4EFE6] hover:bg-[#F4EFE6]/5"
                  style={FONT_MONO}
                >
                  <span>Ver servicios</span>
                </a>
              </div>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-4 border-t border-[#F4EFE6]/15 pt-6 sm:grid-cols-2">
              <div>
                <p
                  className="text-[10px] uppercase tracking-[0.2em] text-[#D4AC86]"
                  style={FONT_MONO}
                >
                  Sede principal
                </p>
                <p className="mt-1.5 text-sm leading-snug text-[#F4EFE6]">
                  {CONTACT.address}
                </p>
              </div>
              <div>
                <p
                  className="text-[10px] uppercase tracking-[0.2em] text-[#D4AC86]"
                  style={FONT_MONO}
                >
                  Atención directa
                </p>
                <p className="mt-1.5 text-sm leading-snug text-[#F4EFE6] tabular-nums">
                  {CONTACT.phone} ·{' '}
                  <span className="text-[#DDD5C7]">{CONTACT.email}</span>
                </p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, ease: EASE_CURVE, delay: 0.08 }}
            className="flex flex-col lg:col-span-6"
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden border-t border-[#F4EFE6]/15 bg-[#241912] lg:h-full lg:min-h-[540px] lg:aspect-auto lg:border-t-0">
              <Image
                src="/images/propuestas/estudio-polo.webp"
                alt="Sala de reuniones de estilo clásico patrimonial de Estudio Contable Polo S.A.C. en Pueblo Libre"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover object-center"
              />
              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#33251B]/55 via-transparent to-[#33251B]/10"
                aria-hidden="true"
              />
              <div className="absolute bottom-0 left-0 right-0 flex items-end justify-between border-t border-[#F4EFE6]/20 bg-[#33251B]/80 px-5 py-3.5 backdrop-blur-sm sm:px-6">
                <span
                  className="text-[10px] uppercase tracking-[0.18em] text-[#F4EFE6]"
                  style={FONT_MONO}
                >
                  {CONTACT.shortAddress}, {CONTACT.district}
                </span>
                <span
                  className="hidden text-[10px] uppercase tracking-[0.18em] text-[#D4AC86] sm:inline"
                  style={FONT_MONO}
                >
                  Lima · Perú
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Quiet ledger index bar on linen */}
      <div className="border-b border-[#33251B]/15 bg-[#EBE4D7]">
        <div className="mx-auto grid max-w-6xl grid-cols-1 divide-y divide-[#33251B]/12 px-5 sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:px-8">
          <div className="flex items-center justify-between py-4 sm:justify-start sm:gap-4 sm:pr-6">
            <span
              className="text-[11px] uppercase tracking-[0.18em] text-[#8F5A38]"
              style={FONT_MONO}
            >
              06 áreas
            </span>
            <span className="text-[13px] text-[#33251B]">
              Contabilidad, planillas y tributación
            </span>
          </div>
          <div className="flex items-center justify-between py-4 sm:justify-center sm:gap-4 sm:px-6">
            <span
              className="text-[11px] uppercase tracking-[0.18em] text-[#8F5A38]"
              style={FONT_MONO}
            >
              Ofic. 414
            </span>
            <span className="text-[13px] text-[#33251B]">
              Atención ejecutiva en Pueblo Libre
            </span>
          </div>
          <div className="flex items-center justify-between py-4 sm:justify-end sm:gap-4 sm:pl-6">
            <span
              className="text-[11px] uppercase tracking-[0.18em] text-[#8F5A38]"
              style={FONT_MONO}
            >
              Directo
            </span>
            <a
              href={CONTACT.phoneHref}
              className="text-[13px] font-medium text-[#33251B] underline decoration-[#8F5A38]/50 underline-offset-4 transition-colors hover:text-[#8F5A38] tabular-nums"
            >
              {CONTACT.phone}
            </a>
          </div>
        </div>
      </div>

      {/* Services editorial matrix */}
      <section
        id="servicios"
        className="scroll-mt-24 border-b border-[#33251B]/15 bg-[#F4EFE6] py-16 sm:py-24"
      >
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.45, ease: EASE_CURVE }}
            className="mb-12 grid grid-cols-1 gap-6 border-b border-[#33251B]/20 pb-8 md:grid-cols-12 md:items-end"
          >
            <div className="md:col-span-7">
              <div className="mb-3 flex items-center gap-3">
                <span className="h-px w-6 bg-[#8F5A38]" aria-hidden="true" />
                <span
                  className="text-[11px] uppercase tracking-[0.2em] text-[#8F5A38]"
                  style={FONT_MONO}
                >
                  Servicios del despacho
                </span>
              </div>
              <h2
                className="text-3xl font-medium leading-[1.12] tracking-[-0.015em] text-[#33251B] sm:text-4xl"
                style={FONT_DISPLAY}
              >
                Seis líneas para sostener el orden financiero de su empresa
              </h2>
            </div>
            <p className="text-[15px] leading-[1.65] text-[#5A554E] md:col-span-5">
              Cada servicio se estructura con entregables claros, cronogramas
              previsibles y comunicación directa con el estudio.
            </p>
          </motion.div>

          <div className="overflow-hidden border border-[#33251B]/20">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
              {SERVICES.map((service, index) => {
                const { linkedModule } = service;
                const borderClasses = [
                  'border-[#33251B]/15',
                  index === SERVICES.length - 1 ? 'border-b-0' : 'border-b',
                  index % 2 === 0 ? 'md:border-r' : 'md:border-r-0',
                  index >= 4 ? 'md:border-b-0' : 'md:border-b',
                  index % 3 !== 2 ? 'lg:border-r' : 'lg:border-r-0',
                  index >= 3 ? 'lg:border-b-0' : 'lg:border-b',
                ].join(' ');

                return (
                  <motion.article
                    key={service.number}
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 'some' }}
                    transition={{
                      duration: 0.4,
                      delay: (index % 3) * 0.05,
                      ease: EASE_CURVE,
                    }}
                    className={`flex flex-col justify-between bg-[#F4EFE6] p-6 transition-colors hover:bg-[#EFE8DC] sm:p-8 ${borderClasses}`}
                  >
                    <div>
                      <div className="mb-5 flex items-baseline justify-between border-b border-[#33251B]/12 pb-3">
                        <span
                          className="text-xs font-medium tracking-[0.14em] text-[#8F5A38] tabular-nums"
                          style={FONT_MONO}
                        >
                          {service.number}
                        </span>
                        <span
                          className="text-[10px] uppercase tracking-[0.18em] text-[#5A554E]"
                          style={FONT_MONO}
                        >
                          {service.category}
                        </span>
                      </div>

                      <h3
                        className="text-[1.45rem] font-medium leading-[1.2] text-[#33251B]"
                        style={FONT_DISPLAY}
                      >
                        {service.title}
                      </h3>

                      <p className="mt-3 text-[14px] leading-[1.65] text-[#5A554E]">
                        {service.summary}
                      </p>

                      <ul className="mt-5 space-y-2.5 border-t border-[#33251B]/10 pt-4">
                        {service.deliverables.map((item) => (
                          <li
                            key={item}
                            className="flex items-start gap-2.5 text-[13px] leading-[1.45] text-[#33251B]"
                          >
                            <span
                              className="mt-[7px] h-1 w-1 shrink-0 bg-[#8F5A38]"
                              aria-hidden="true"
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {linkedModule ? (
                      <div className="mt-6 pt-2">
                        <button
                          type="button"
                          onClick={() => handleJumpToModule(linkedModule)}
                          className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-[#8F5A38] underline decoration-[#8F5A38]/40 underline-offset-4 transition-colors hover:text-[#33251B] hover:decoration-[#33251B]"
                          style={FONT_MONO}
                        >
                          <span>Incluir en calculadora</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ) : (
                      <div className="mt-6 pt-2">
                        <a
                          href="#contacto"
                          className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-[#5A554E] underline decoration-[#33251B]/25 underline-offset-4 transition-colors hover:text-[#33251B] hover:decoration-[#33251B]"
                          style={FONT_MONO}
                        >
                          <span>Consultar alcance</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                      </div>
                    )}
                  </motion.article>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Outsourcing & Payroll Calculator */}
      <section
        id="calculadora"
        className="scroll-mt-24 border-b border-[#33251B]/15 bg-[#EBE4D7] py-16 sm:py-24"
      >
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.45, ease: EASE_CURVE }}
            className="mb-10 grid grid-cols-1 gap-5 md:grid-cols-12 md:items-end"
          >
            <div className="md:col-span-8">
              <div className="mb-3 flex items-center gap-3">
                <span className="h-px w-6 bg-[#8F5A38]" aria-hidden="true" />
                <span
                  className="text-[11px] uppercase tracking-[0.2em] text-[#8F5A38]"
                  style={FONT_MONO}
                >
                  Calculadora referencial
                </span>
              </div>
              <h2
                className="text-3xl font-medium leading-[1.12] tracking-[-0.015em] text-[#33251B] sm:text-4xl"
                style={FONT_DISPLAY}
              >
                Estime el alcance de outsourcing y planillas
              </h2>
            </div>
            <div className="flex items-center gap-2 text-[#5A554E] md:col-span-4 md:justify-end">
              <FileSpreadsheet
                className="h-4 w-4 shrink-0 text-[#8F5A38]"
                strokeWidth={1.6}
              />
              <span
                className="text-[11px] uppercase tracking-[0.16em]"
                style={FONT_MONO}
              >
                Código · {INQUIRY_CODE}
              </span>
            </div>
          </motion.div>

          <div className="grid grid-cols-1 border border-[#33251B]/25 bg-[#F4EFE6] lg:grid-cols-12">
            {/* Left inputs column */}
            <div className="space-y-8 p-6 sm:p-8 lg:col-span-7 lg:border-r lg:border-[#33251B]/20 lg:p-10">
              {/* Step 1: Modules */}
              <div>
                <div className="mb-3 flex items-baseline justify-between gap-2">
                  <label
                    className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#33251B]"
                    style={FONT_MONO}
                  >
                    1. Combinación de servicios
                  </label>
                  <span className="text-xs text-[#5A554E]">
                    Selección múltiple
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {MODULES.map((mod) => {
                    const active = selectedModules.includes(mod.id);
                    return (
                      <button
                        key={mod.id}
                        type="button"
                        onClick={() => handleToggleModule(mod.id)}
                        aria-pressed={active}
                        className={`flex flex-col justify-between border p-4 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8F5A38] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F4EFE6] ${
                          active
                            ? 'border-[#33251B] bg-[#33251B] text-[#F4EFE6]'
                            : 'border-[#33251B]/25 bg-[#F4EFE6] text-[#33251B] hover:border-[#8F5A38]'
                        }`}
                      >
                        <div className="flex w-full items-center justify-between gap-2">
                          <span
                            className="text-[15px] font-medium leading-tight"
                            style={FONT_DISPLAY}
                          >
                            {mod.label}
                          </span>
                          <span
                            className={`flex h-4 w-4 shrink-0 items-center justify-center border ${
                              active
                                ? 'border-[#C89B75] bg-[#8F5A38] text-[#F4EFE6]'
                                : 'border-[#33251B]/35 bg-transparent'
                            }`}
                            aria-hidden="true"
                          >
                            {active && (
                              <Check className="h-3 w-3" strokeWidth={2.2} />
                            )}
                          </span>
                        </div>
                        <p
                          className={`mt-2.5 text-[12px] leading-[1.45] ${
                            active ? 'text-[#DDD5C7]' : 'text-[#5A554E]'
                          }`}
                        >
                          {mod.description}
                        </p>
                      </button>
                    );
                  })}
                </div>

                {moduleNotice && (
                  <p
                    role="status"
                    className="mt-2.5 text-xs text-[#8F5A38]"
                  >
                    {moduleNotice}
                  </p>
                )}
              </div>

              {/* Step 2: Monthly vouchers */}
              <div className="border-t border-[#33251B]/12 pt-7">
                <div className="mb-3 flex items-baseline justify-between gap-2">
                  <label
                    className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#33251B]"
                    style={FONT_MONO}
                  >
                    2. Comprobantes mensuales
                  </label>
                  <span className="text-xs text-[#5A554E]">
                    Compras y ventas
                  </span>
                </div>

                <div
                  role="radiogroup"
                  aria-label="Rango de comprobantes mensuales"
                  className="grid grid-cols-3 border border-[#33251B]/25"
                >
                  {VOUCHER_TIERS.map((tier, idx) => {
                    const selected = voucherTier === tier.id;
                    return (
                      <button
                        key={tier.id}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => setVoucherTier(tier.id)}
                        className={`flex flex-col items-center justify-center px-2 py-4 text-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#8F5A38] sm:px-4 ${
                          idx < VOUCHER_TIERS.length - 1
                            ? 'border-r border-[#33251B]/20'
                            : ''
                        } ${
                          selected
                            ? 'bg-[#8F5A38] text-[#F4EFE6]'
                            : 'bg-[#F4EFE6] text-[#33251B] hover:bg-[#EFE8DC]'
                        }`}
                      >
                        <span
                          className="text-[15px] font-semibold tracking-tight tabular-nums sm:text-base"
                          style={FONT_MONO}
                        >
                          {tier.label}
                        </span>
                        <span
                          className={`mt-1 hidden text-[11px] sm:block ${
                            selected ? 'text-[#F4EFE6]/90' : 'text-[#5A554E]'
                          }`}
                        >
                          {tier.detail}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 3: Staff slider */}
              <div className="border-t border-[#33251B]/12 pt-7">
                <div className="mb-4 flex items-end justify-between gap-4">
                  <div>
                    <label
                      htmlFor="estudio-polo-staff"
                      className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#33251B]"
                      style={FONT_MONO}
                    >
                      3. Colaboradores en planilla
                    </label>
                    <p className="mt-1 text-xs text-[#5A554E]">
                      {hasPayroll
                        ? 'Ajusta el cálculo mensual de boletas, aportes y PLAME.'
                        : 'Planillas está desactivado; active el módulo para incorporarlo.'}
                    </p>
                  </div>
                  <div className="shrink-0 border border-[#33251B]/25 bg-[#EBE4D7] px-3.5 py-2 text-right">
                    <span
                      className="block text-xl font-semibold leading-none text-[#33251B] tabular-nums"
                      style={FONT_MONO}
                    >
                      {staffCount}
                    </span>
                    <span
                      className="mt-1 block text-[9px] uppercase tracking-[0.16em] text-[#5A554E]"
                      style={FONT_MONO}
                    >
                      {staffCount === 1 ? 'persona' : 'personas'}
                    </span>
                  </div>
                </div>

                <div className="pt-1">
                  <input
                    id="estudio-polo-staff"
                    type="range"
                    min={1}
                    max={50}
                    step={1}
                    value={staffCount}
                    onChange={(event) => {
                      const next = Number(event.target.value);
                      setStaffCount(next);
                      if (!selectedModules.includes('planillas')) {
                        setSelectedModules((current) => [
                          ...current,
                          'planillas',
                        ]);
                        setModuleNotice(null);
                      }
                    }}
                    className="h-2 w-full cursor-pointer appearance-none border border-[#33251B]/25 bg-[#DDD5C7] accent-[#8F5A38]"
                    style={{
                      background: `linear-gradient(to right, #8F5A38 0%, #8F5A38 ${sliderProgress}%, #DDD5C7 ${sliderProgress}%, #DDD5C7 100%)`,
                    }}
                  />
                  <div
                    className="mt-2 flex justify-between text-[10px] tracking-[0.12em] text-[#5A554E] tabular-nums"
                    style={FONT_MONO}
                  >
                    <span>1</span>
                    <span>15</span>
                    <span>30</span>
                    <span>50</span>
                  </div>
                </div>

                {!hasPayroll && (
                  <button
                    type="button"
                    onClick={() => handleToggleModule('planillas')}
                    className="mt-3 text-[11px] font-medium uppercase tracking-[0.14em] text-[#8F5A38] underline decoration-[#8F5A38]/40 underline-offset-4 transition-colors hover:text-[#33251B]"
                    style={FONT_MONO}
                  >
                    + Activar módulo de planillas
                  </button>
                )}
              </div>

              {/* Copyable inquiry brief */}
              <div className="border-t border-[#33251B]/12 pt-7">
                <div className="mb-2.5 flex items-center justify-between gap-3">
                  <span
                    className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#33251B]"
                    style={FONT_MONO}
                  >
                    Resumen listo para enviar
                  </span>
                  <span
                    className="text-[10px] uppercase tracking-[0.16em] text-[#8F5A38] tabular-nums"
                    style={FONT_MONO}
                  >
                    Ref. {INQUIRY_CODE}
                  </span>
                </div>
                <pre
                  className="overflow-x-auto whitespace-pre-wrap break-words border border-[#33251B]/18 bg-[#EBE4D7]/70 p-4 text-[12px] leading-[1.6] text-[#33251B]"
                  style={FONT_MONO}
                >
                  {inquiryBrief}
                </pre>
              </div>
            </div>

            {/* Right walnut summary folio */}
            <div className="flex flex-col justify-between bg-[#33251B] p-6 text-[#F4EFE6] sm:p-8 lg:col-span-5 lg:p-10">
              <div>
                <div className="flex items-center justify-between border-b border-[#F4EFE6]/15 pb-4">
                  <span
                    className="text-[10px] uppercase tracking-[0.2em] text-[#D4AC86]"
                    style={FONT_MONO}
                  >
                    Plan referencial
                  </span>
                  <span
                    className="text-[10px] uppercase tracking-[0.18em] text-[#DDD5C7] tabular-nums"
                    style={FONT_MONO}
                  >
                    {INQUIRY_CODE}
                  </span>
                </div>

                <motion.div
                  key={estimate.tierName}
                  initial={{ opacity: 0.7, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, ease: EASE_CURVE }}
                >
                  <h3
                    className="mt-5 text-3xl font-medium leading-[1.12] text-[#F4EFE6] sm:text-[2.1rem]"
                    style={FONT_DISPLAY}
                  >
                    {estimate.tierName}
                  </h3>
                  <p className="mt-3 text-[14px] leading-[1.6] text-[#DDD5C7]">
                    {estimate.tierSubtitle}
                  </p>
                </motion.div>

                <div className="mt-7 grid grid-cols-2 border border-[#F4EFE6]/18">
                  <div className="border-r border-[#F4EFE6]/18 p-4">
                    <span
                      className="block text-[10px] uppercase tracking-[0.16em] text-[#D4AC86]"
                      style={FONT_MONO}
                    >
                      Ahorro estimado
                    </span>
                    <span
                      className="mt-2 block text-2xl font-semibold text-[#F4EFE6] tabular-nums"
                      style={FONT_MONO}
                    >
                      {estimate.hoursSaved} h
                    </span>
                    <span className="mt-1 block text-[11px] text-[#DDD5C7]">
                      por mes en carga interna
                    </span>
                  </div>
                  <div className="p-4">
                    <span
                      className="block text-[10px] uppercase tracking-[0.16em] text-[#D4AC86]"
                      style={FONT_MONO}
                    >
                      Comprobantes
                    </span>
                    <span
                      className="mt-2 block text-2xl font-semibold text-[#F4EFE6] tabular-nums"
                      style={FONT_MONO}
                    >
                      {estimate.voucherLabel}
                    </span>
                    <span className="mt-1 block text-[11px] text-[#DDD5C7]">
                      {estimate.includesPayroll
                        ? `+ ${staffCount} en planilla`
                        : 'sin planilla'}
                    </span>
                  </div>
                </div>

                <div className="mt-7">
                  <p
                    className="mb-3 text-[10px] uppercase tracking-[0.18em] text-[#D4AC86]"
                    style={FONT_MONO}
                  >
                    Entregables incluidos
                  </p>
                  <ul className="space-y-2.5">
                    {estimate.deliverables.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 text-[13px] leading-[1.5] text-[#F4EFE6]"
                      >
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#C89B75]"
                          strokeWidth={1.8}
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 border-t border-[#F4EFE6]/15 pt-4">
                  <p
                    className="text-[10px] uppercase tracking-[0.16em] text-[#D4AC86]"
                    style={FONT_MONO}
                  >
                    Ritmo de trabajo
                  </p>
                  <p className="mt-1 text-[13px] text-[#F4EFE6]">
                    {estimate.reviewCadence}
                  </p>
                </div>
              </div>

              <div className="mt-8 space-y-3 border-t border-[#F4EFE6]/15 pt-6">
                <button
                  type="button"
                  onClick={() => handleCopy(inquiryBrief, 'brief')}
                  className="flex w-full items-center justify-center gap-2 border border-[#C89B75] bg-[#8F5A38] px-5 py-3.5 text-[12px] font-medium uppercase tracking-[0.14em] text-[#F4EFE6] transition-colors hover:bg-[#A06742]"
                  style={FONT_MONO}
                >
                  {copiedState === 'brief' ? (
                    <>
                      <Check className="h-4 w-4" strokeWidth={2} />
                      <span>Resumen copiado</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" strokeWidth={1.7} />
                      <span>Copiar resumen ({INQUIRY_CODE})</span>
                    </>
                  )}
                </button>

                <a
                  href={mailtoInquiryHref}
                  className="flex w-full items-center justify-center gap-2 border border-[#F4EFE6]/30 px-5 py-3 text-[11px] font-medium uppercase tracking-[0.14em] text-[#F4EFE6] transition-colors hover:border-[#F4EFE6] hover:bg-[#F4EFE6]/5"
                  style={FONT_MONO}
                >
                  <Mail className="h-3.5 w-3.5" strokeWidth={1.7} />
                  <span>Enviar a {CONTACT.email}</span>
                </a>

                <p className="pt-1 text-center text-[11px] leading-[1.5] text-[#DDD5C7]/85">
                  Estimación orientativa de alcance y horas. La cotización
                  formal se confirma según régimen y volumen documental real.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Executive principles bar */}
      <section
        aria-label="Principios de trabajo"
        className="border-b border-[#33251B]/15 bg-[#F4EFE6] py-16 sm:py-20"
      >
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="mb-2.5 flex items-center gap-3">
                <span className="h-px w-6 bg-[#8F5A38]" aria-hidden="true" />
                <span
                  className="text-[11px] uppercase tracking-[0.2em] text-[#8F5A38]"
                  style={FONT_MONO}
                >
                  Principios del estudio
                </span>
              </div>
              <h2
                className="text-3xl font-medium tracking-[-0.015em] text-[#33251B]"
                style={FONT_DISPLAY}
              >
                Tres compromisos en cada cierre
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 divide-y divide-[#33251B]/15 border-y border-[#33251B]/20 md:grid-cols-3 md:divide-x md:divide-y-0">
            {PRINCIPLES.map((principle, idx) => (
              <motion.div
                key={principle.title}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{
                  duration: 0.4,
                  delay: idx * 0.06,
                  ease: EASE_CURVE,
                }}
                className="py-8 md:px-7 md:first:pl-0 md:last:pr-0"
              >
                <div className="mb-4 flex items-center justify-between text-[#8F5A38]">
                  {renderPrincipleIcon(principle.iconKey)}
                  <span
                    className="text-[11px] uppercase tracking-[0.2em] text-[#5A554E]"
                    style={FONT_MONO}
                  >
                    {principle.number}
                  </span>
                </div>
                <h3
                  className="text-2xl font-medium text-[#33251B]"
                  style={FONT_DISPLAY}
                >
                  {principle.title}
                </h3>
                <p className="mt-3 text-[14px] leading-[1.65] text-[#5A554E]">
                  {principle.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact card */}
      <section
        id="contacto"
        className="scroll-mt-24 bg-[#EBE4D7] py-16 sm:py-24"
      >
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.45, ease: EASE_CURVE }}
            className="grid grid-cols-1 border border-[#33251B]/25 bg-[#F4EFE6] lg:grid-cols-12"
          >
            <div className="flex flex-col justify-between p-6 sm:p-10 lg:col-span-5 lg:border-r lg:border-[#33251B]/20">
              <div>
                <div className="mb-3 flex items-center gap-3">
                  <span className="h-px w-6 bg-[#8F5A38]" aria-hidden="true" />
                  <span
                    className="text-[11px] uppercase tracking-[0.2em] text-[#8F5A38]"
                    style={FONT_MONO}
                  >
                    Contacto directo
                  </span>
                </div>
                <h2
                  className="text-3xl font-medium leading-[1.12] tracking-[-0.015em] text-[#33251B] sm:text-4xl"
                  style={FONT_DISPLAY}
                >
                  Coordine una evaluación en Pueblo Libre o por correo
                </h2>
                <p className="mt-4 text-[15px] leading-[1.65] text-[#5A554E]">
                  Comparta el código{' '}
                  <span
                    className="font-medium text-[#33251B]"
                    style={FONT_MONO}
                  >
                    {INQUIRY_CODE}
                  </span>{' '}
                  o el resumen generado en la calculadora para recibir una
                  atención más precisa desde el primer contacto.
                </p>
              </div>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row lg:flex-col">
                <a
                  href={CONTACT.phoneHref}
                  className="inline-flex items-center justify-center gap-2 border border-[#33251B] bg-[#33251B] px-5 py-3.5 text-[12px] font-medium uppercase tracking-[0.14em] text-[#F4EFE6] transition-colors hover:bg-[#463326]"
                  style={FONT_MONO}
                >
                  <Phone className="h-4 w-4" strokeWidth={1.7} />
                  <span className="tabular-nums">Llamar · {CONTACT.phone}</span>
                </a>
                <button
                  type="button"
                  onClick={() => handleCopy(CONTACT.email, 'email')}
                  className="inline-flex items-center justify-center gap-2 border border-[#33251B]/30 px-5 py-3 text-[11px] font-medium uppercase tracking-[0.14em] text-[#33251B] transition-colors hover:border-[#8F5A38] hover:text-[#8F5A38]"
                  style={FONT_MONO}
                >
                  {copiedState === 'email' ? (
                    <>
                      <Check className="h-3.5 w-3.5" strokeWidth={2} />
                      <span>Correo copiado</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" strokeWidth={1.6} />
                      <span>Copiar correo principal</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="divide-y divide-[#33251B]/15 lg:col-span-7">
              <div className="flex flex-col gap-2 p-6 sm:flex-row sm:items-start sm:justify-between sm:p-8">
                <div className="flex items-center gap-2.5 text-[#8F5A38]">
                  <MapPin className="h-4 w-4 shrink-0" strokeWidth={1.6} />
                  <span
                    className="text-[11px] uppercase tracking-[0.18em]"
                    style={FONT_MONO}
                  >
                    Oficina
                  </span>
                </div>
                <p className="text-[15px] font-medium text-[#33251B] sm:text-right">
                  {CONTACT.address}
                </p>
              </div>

              <div className="flex flex-col gap-2 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
                <div className="flex items-center gap-2.5 text-[#8F5A38]">
                  <Phone className="h-4 w-4 shrink-0" strokeWidth={1.6} />
                  <span
                    className="text-[11px] uppercase tracking-[0.18em]"
                    style={FONT_MONO}
                  >
                    Teléfono
                  </span>
                </div>
                <a
                  href={CONTACT.phoneHref}
                  className="text-[16px] font-medium text-[#33251B] underline decoration-[#8F5A38]/40 underline-offset-4 transition-colors hover:text-[#8F5A38] tabular-nums"
                  style={FONT_MONO}
                >
                  {CONTACT.phone}
                </a>
              </div>

              <div className="flex flex-col gap-2 p-6 sm:flex-row sm:items-start sm:justify-between sm:p-8">
                <div className="flex items-center gap-2.5 text-[#8F5A38]">
                  <Mail className="h-4 w-4 shrink-0" strokeWidth={1.6} />
                  <span
                    className="text-[11px] uppercase tracking-[0.18em]"
                    style={FONT_MONO}
                  >
                    Correo corporativo
                  </span>
                </div>
                <div className="flex flex-col gap-1 sm:items-end">
                  <a
                    href={`mailto:${CONTACT.email}`}
                    className="break-all text-[15px] font-medium text-[#33251B] underline decoration-[#8F5A38]/40 underline-offset-4 transition-colors hover:text-[#8F5A38]"
                  >
                    {CONTACT.email}
                  </a>
                  <a
                    href={`mailto:${CONTACT.altEmail}`}
                    className="break-all text-[13px] text-[#5A554E] transition-colors hover:text-[#33251B]"
                  >
                    Alternativo: {CONTACT.altEmail}
                  </a>
                </div>
              </div>

              <div className="flex flex-col gap-2 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
                <div className="flex items-center gap-2.5 text-[#8F5A38]">
                  <ArrowUpRight className="h-4 w-4 shrink-0" strokeWidth={1.6} />
                  <span
                    className="text-[11px] uppercase tracking-[0.18em]"
                    style={FONT_MONO}
                  >
                    Sitio institucional
                  </span>
                </div>
                <a
                  href={CONTACT.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#33251B] underline decoration-[#33251B]/30 underline-offset-4 transition-colors hover:text-[#8F5A38]"
                >
                  <span>{CONTACT.websiteLabel}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer with generous bottom padding for floating proposal bar */}
      <footer className="bg-[#33251B] pb-28 pt-14 text-[#F4EFE6] sm:pb-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="flex flex-col gap-8 border-b border-[#F4EFE6]/15 pb-10 md:flex-row md:items-end md:justify-between">
            <div>
              <p
                className="text-2xl font-medium text-[#F4EFE6]"
                style={FONT_DISPLAY}
              >
                {CONTACT.company}
              </p>
              <p className="mt-2 text-sm text-[#DDD5C7]">{CONTACT.address}</p>
            </div>

            <div className="flex flex-wrap items-center gap-x-7 gap-y-3">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="text-[11px] uppercase tracking-[0.18em] text-[#DDD5C7] transition-colors hover:text-[#F4EFE6]"
                  style={FONT_MONO}
                >
                  {link.label}
                </a>
              ))}
              <a
                href={CONTACT.phoneHref}
                className="text-[11px] uppercase tracking-[0.18em] text-[#D4AC86] tabular-nums transition-colors hover:text-[#F4EFE6]"
                style={FONT_MONO}
              >
                {CONTACT.phone}
              </a>
            </div>
          </div>

          <p className="mt-7 text-[12px] leading-[1.7] text-[#DDD5C7]/85">
            Muestra web inicial preparada para Estudio Contable Polo S.A.C.
            (Pueblo Libre) · ¿Deseas la versión completa con mayor diseño,
            animaciones e impacto? Escribe a{' '}
            <a
              href={`mailto:${CONTACT.portfolioEmail}`}
              className="text-[#F4EFE6] underline decoration-[#C89B75] underline-offset-4 transition-colors hover:text-[#D4AC86]"
            >
              {CONTACT.portfolioEmail}
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
