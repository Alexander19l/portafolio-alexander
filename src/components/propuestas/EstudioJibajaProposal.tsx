"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useInView,
} from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  Calculator,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  FileCheck2,
  FileSpreadsheet,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from "lucide-react";

type TaxRegime = "NRUS" | "RER" | "MYPE" | "GENERAL";
type BillingCycle = "mensual" | "anual";
type ServiceId =
  | "outsourcing"
  | "tributaria"
  | "planillas"
  | "constitucion"
  | "reconstruccion"
  | "personas"
  | "auditoria";

interface ServiceItem {
  id: ServiceId;
  index: string;
  tabLabel: string;
  title: string;
  category: string;
  timeline: string;
  summary: string;
  deliverables: string[];
  idealFor: string;
  portrait: {
    src: string;
    alt: string;
    caption: string;
    sector: string;
  };
  preset: {
    regime: TaxRegime;
    invoices: number;
    employees: number;
    planLabel: string;
  };
}

interface PlanItem {
  id: "emprende" | "crecimiento" | "empresa";
  name: string;
  regime: TaxRegime;
  regimeLabel: string;
  badge?: string;
  featured?: boolean;
  monthlyPrice: number;
  idealFor: string;
  invoiceLimit: string;
  features: string[];
  presetInvoices: number;
  presetEmployees: number;
}

interface RegimeSpec {
  id: TaxRegime;
  label: string;
  fullName: string;
  planName: string;
  baseFee: number;
  description: string;
  sunatObligations: string[];
  booksObligation: string;
  annualObligation: string;
}

interface TestimonialItem {
  id: string;
  quote: string;
  author: string;
  role: string;
  sector: string;
  serviceTag: string;
  photo: string;
  alt: string;
}

interface ClientLogoItem {
  id: string;
  name: string;
  sector: string;
  src: string;
  alt: string;
}

const EASE_CRISP = [0.22, 1, 0.36, 1] as const;

const SCOPED_CSS = `
@keyframes jibaja-marquee-scroll {
  0% {
    transform: translate3d(0, 0, 0);
  }
  100% {
    transform: translate3d(-50%, 0, 0);
  }
}

.jibaja-marquee-track {
  display: flex;
  width: max-content;
  animation: jibaja-marquee-scroll 30s linear infinite;
}

.jibaja-marquee-wrap:hover .jibaja-marquee-track {
  animation-play-state: paused;
}

@media (prefers-reduced-motion: reduce) {
  .jibaja-marquee-track {
    animation: none;
    flex-wrap: wrap;
    width: 100%;
    justify-content: center;
    gap: 12px;
    padding-inline: 16px;
  }
  .jibaja-marquee-track > div {
    margin-right: 0;
  }
  .jibaja-marquee-dup {
    display: none;
  }
}

.jibaja-range {
  -webkit-appearance: none;
  appearance: none;
  width: 100%;
  height: 6px;
  border-radius: 9999px;
  outline: none;
  cursor: pointer;
}

.jibaja-range::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 20px;
  height: 20px;
  border-radius: 9999px;
  background: #14AB9E;
  border: 3px solid #FFFFFF;
  box-shadow: 0 2px 6px rgba(8, 52, 128, 0.28);
  cursor: pointer;
  transition: transform 0.15s ease, background-color 0.15s ease;
}

.jibaja-range::-webkit-slider-thumb:hover {
  transform: scale(1.08);
  background: #109186;
}

.jibaja-range::-moz-range-thumb {
  width: 20px;
  height: 20px;
  border-radius: 9999px;
  background: #14AB9E;
  border: 3px solid #FFFFFF;
  box-shadow: 0 2px 6px rgba(8, 52, 128, 0.28);
  cursor: pointer;
  transition: transform 0.15s ease, background-color 0.15s ease;
}

.jibaja-range:focus-visible {
  box-shadow: 0 0 0 3px rgba(20, 171, 158, 0.35);
}

.jibaja-cobalt-grid {
  background-image:
    linear-gradient(to right, rgba(255, 255, 255, 0.055) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(255, 255, 255, 0.055) 1px, transparent 1px);
  background-size: 56px 56px;
}

.jibaja-no-scrollbar::-webkit-scrollbar {
  display: none;
}
.jibaja-no-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
`;

const STUDIO = {
  name: "Estudio Contable Jibaja",
  shortName: "Jibaja",
  address: "Av. Cuba 254 Dpto 402, Jesús María, Lima",
  addressShort: "Av. Cuba 254 Dpto 402, Jesús María",
  phone: "+51 982 114 468",
  phoneHref: "tel:+51982114468",
  whatsappBase: "https://wa.me/51982114468",
  email: "info@estudiojibaja.com",
  emailHref: "mailto:info@estudiojibaja.com",
  mapsHref:
    "https://www.google.com/maps/search/?api=1&query=Av.+Cuba+254+Jes%C3%BAs+Mar%C3%ADa+Lima+Per%C3%BA",
  logo: "/images/propuestas/real/estudio-jibaja/logo.png",
  video: "/videos/propuesta-jibaja.mp4",
  videoPoster: "/images/propuestas/estudio-jibaja.webp",
  founderPhoto: "/images/propuestas/real/estudio-jibaja/jhonny.webp",
} as const;

const NAV_LINKS = [
  { href: "#nosotros", label: "Nosotros" },
  { href: "#servicios", label: "Servicios" },
  { href: "#planes", label: "Planes Mype" },
  { href: "#clientes", label: "Clientes" },
  { href: "#cotizar", label: "Cotizar" },
] as const;

const CLIENT_LOGOS: ClientLogoItem[] = [
  {
    id: "cofeco",
    name: "COFECO",
    sector: "Comercial Ferretero Cóndor",
    src: "/images/propuestas/real/estudio-jibaja/cl-cofeco.webp",
    alt: "Logo de COFECO Comercial Ferretero Cóndor",
  },
  {
    id: "grafica",
    name: "Gráfica JR",
    sector: "Merchandising e imprenta",
    src: "/images/propuestas/real/estudio-jibaja/cl-grafica.webp",
    alt: "Logo de Gráfica JR Merchandising",
  },
  {
    id: "lavanderia",
    name: "Lavandería Yoel Naivares",
    sector: "Laundry Servis Fast Express",
    src: "/images/propuestas/real/estudio-jibaja/cl-lavanderia.webp",
    alt: "Logo de Lavandería Yoel Naivares Laundry Servis",
  },
  {
    id: "combo",
    name: "Tu Combo Bur Bros EIRL",
    sector: "Gastronomía MYPE",
    src: "/images/propuestas/real/estudio-jibaja/cl-combo.webp",
    alt: "Logo de Tu Combo Bur Bros EIRL",
  },
  {
    id: "montaltruck",
    name: "Montaltruck SAC",
    sector: "Transporte y logística",
    src: "/images/propuestas/real/estudio-jibaja/cl-montaltruck.webp",
    alt: "Logo de Montaltruck SAC",
  },
];

const KPI_ITEMS = [
  {
    id: "declaraciones",
    prefix: "+",
    target: 120,
    suffix: "",
    label: "Declaraciones mensuales al día",
    detail: "PDT 621, SIRE y cuotas presentadas según cronograma SUNAT.",
  },
  {
    id: "plan-inicial",
    prefix: "S/ ",
    target: 150,
    suffix: "",
    label: "Plan inicial transparente",
    detail: "Tarifa fija mensual para negocios en Nuevo RUS sin cargos ocultos.",
  },
  {
    id: "cumplimiento",
    prefix: "",
    target: 100,
    suffix: "%",
    label: "Cumplimiento SUNAT",
    detail: "Revisiones preventivas y respaldo documental antes de cada vencimiento.",
  },
  {
    id: "respuesta",
    prefix: "",
    target: 24,
    suffix: " h",
    label: "Tiempo de respuesta",
    detail: "Canal directo por WhatsApp, correo o reunión en Jesús María.",
  },
] as const;

const SERVICES: ServiceItem[] = [
  {
    id: "outsourcing",
    index: "01",
    tabLabel: "Outsourcing contable",
    title: "Outsourcing contable integral",
    category: "Operación mensual",
    timeline: "Cierre mensual · 5 días hábiles",
    summary:
      "Llevamos el registro completo de compras, ventas, cajas y bancos con cierre ordenado y reportes financieros comprensibles para decidir con datos reales.",
    deliverables: [
      "Registro electrónico de compras, ventas y diario según tu régimen.",
      "Conciliación bancaria mensual y control de comprobantes emitidos.",
      "Estados financieros claros para gerencia y solicitudes bancarias.",
      "Archivo digital ordenado y respaldo ante revisiones internas.",
    ],
    idealFor: "MYPEs y empresas en operación continua que desean delegar su contabilidad con total visibilidad.",
    portrait: {
      src: "/images/propuestas/real/estudio-jibaja/cliente-1.webp",
      alt: "Representante de empresa comercial asesorada por Estudio Contable Jibaja",
      caption: "Control mensual sin atrasos",
      sector: "Comercio y distribución · Lima",
    },
    preset: {
      regime: "MYPE",
      invoices: 80,
      employees: 2,
      planLabel: "Outsourcing contable",
    },
  },
  {
    id: "tributaria",
    index: "02",
    tabLabel: "Tributación SUNAT",
    title: "Asesoría tributaria y declaraciones SUNAT",
    category: "Cumplimiento fiscal",
    timeline: "Según cronograma del último dígito RUC",
    summary:
      "Determinamos IGV y Renta cada mes, enviamos tus declaraciones a tiempo y respondemos consultas preventivas para evitar multas o inconsistencias.",
    deliverables: [
      "Cálculo y presentación puntual de PDT 621 / Declara Fácil o cuota NRUS.",
      "Validación previa en SIRE (Registro de Compras y Ventas Electrónico).",
      "Alertas anticipadas de vencimientos y proyecciones de impuestos.",
      "Soporte frente a esquelas, cartas inductivas y requerimientos SUNAT.",
    ],
    idealFor: "Negocios afectos a declaraciones mensuales y anuales que buscan cero contingencias fiscales.",
    portrait: {
      src: "/images/propuestas/real/estudio-jibaja/cliente-2.webp",
      alt: "Emprendedora asesorada en cumplimiento tributario",
      caption: "Cero multas por vencimiento",
      sector: "Servicios y comercio MYPE",
    },
    preset: {
      regime: "RER",
      invoices: 60,
      employees: 0,
      planLabel: "Tributación SUNAT",
    },
  },
  {
    id: "planillas",
    index: "03",
    tabLabel: "Planillas y laboral",
    title: "Gestión laboral y planillas electrónicas",
    category: "Gestión de equipo",
    timeline: "Cierre de planilla · Mensual",
    summary:
      "Administramos la planilla de tu equipo de principio a fin: altas y bajas, boletas de pago, aportes sociales y cumplimiento frente a SUNAFIL.",
    deliverables: [
      "Altas, bajas y modificaciones oportunas en T-Registro.",
      "Declaración mensual de PLAME, AFPnet, ONP y EsSalud.",
      "Cálculo de boletas, gratificaciones, CTS, vacaciones y liquidaciones.",
      "Orientación en contratos laborales y régimen especial REMYPE.",
    ],
    idealFor: "Empleadores desde 1 trabajador en adelante que buscan orden laboral y cálculo exacto.",
    portrait: {
      src: "/images/propuestas/real/estudio-jibaja/profile.webp",
      alt: "Empresario cliente del servicio de gestión de planillas",
      caption: "Boletas y aportes exactos",
      sector: "Gastronomía, logística y servicios",
    },
    preset: {
      regime: "MYPE",
      invoices: 60,
      employees: 6,
      planLabel: "Planillas y laboral",
    },
  },
  {
    id: "constitucion",
    index: "04",
    tabLabel: "Constitución",
    title: "Constitución y formalización de empresas",
    category: "Inicio de negocio",
    timeline: "Acompañamiento · 7 a 12 días hábiles",
    summary:
      "Te guiamos desde la idea hasta operar formalmente: elección de personería (EIRL, SAC, SRL), inscripción de RUC y selección del régimen tributario óptimo.",
    deliverables: [
      "Evaluación comparativa entre persona natural con negocio y persona jurídica.",
      "Elaboración y acompañamiento en minuta, reserva de nombre y registros.",
      "Activación de RUC, Clave SOL y emisión electrónica de comprobantes.",
      "Recomendación de régimen (NRUS, RER o MYPE) según tu proyección real.",
    ],
    idealFor: "Emprendedores y socios en Lima que inician un nuevo proyecto y quieren empezar bien ordenados.",
    portrait: {
      src: "/images/propuestas/real/estudio-jibaja/cliente-2.webp",
      alt: "Socia fundadora durante proceso de formalización empresarial",
      caption: "De la idea al RUC activo",
      sector: "Nuevos negocios en Jesús María y Lima",
    },
    preset: {
      regime: "RER",
      invoices: 20,
      employees: 0,
      planLabel: "Constitución y formalización",
    },
  },
  {
    id: "reconstruccion",
    index: "05",
    tabLabel: "Reconstrucción",
    title: "Reconstrucción y regularización contable",
    category: "Puesta al día",
    timeline: "Diagnóstico inicial · 48 h hábiles",
    summary:
      "Recuperamos periodos atrasados, corregimos inconsistencias de gestiones anteriores y conciliamos saldos para devolverle tranquilidad fiscal a tu empresa.",
    deliverables: [
      "Auditoría rápida de periodos pendientes y omisiones declaradas.",
      "Cruce de comprobantes electrónicos, detracciones y estados bancarios.",
      "Reconstrucción de libros contables y presentación de rectificatorias.",
      "Hoja de ruta para acogerte a fraccionamiento o gradualidad de corresponder.",
    ],
    idealFor: "Empresas con atrasos, cambios de contador o saldos históricos sin conciliar.",
    portrait: {
      src: "/images/propuestas/real/estudio-jibaja/cliente-1.webp",
      alt: "Gerente comercial tras regularización de periodos atrasados",
      caption: "Periodos históricos al día",
      sector: "Empresas en regularización fiscal",
    },
    preset: {
      regime: "MYPE",
      invoices: 120,
      employees: 3,
      planLabel: "Reconstrucción contable",
    },
  },
  {
    id: "personas",
    index: "06",
    tabLabel: "Personas naturales",
    title: "Asesoría a personas naturales",
    category: "Rentas personales",
    timeline: "Seguimiento trimestral o anual",
    summary:
      "Acompañamiento tributario claro para profesionales independientes, consultores, arrendadores y perceptores de rentas de primera, segunda, cuarta o quinta categoría.",
    deliverables: [
      "Control de recibos por honorarios electrónicos y suspensión de retenciones.",
      "Cálculo mensual de impuestos por alquileres (1.ª categoría).",
      "Determinación de gastos deducibles adicionales (hasta 3 UIT).",
      "Preparación y envío de la Declaración Jurada Anual de personas.",
    ],
    idealFor: "Profesionales independientes, arrendadores y ejecutivos con múltiples fuentes de renta.",
    portrait: {
      src: "/images/propuestas/real/estudio-jibaja/profile.webp",
      alt: "Profesional independiente asesorado en rentas personales",
      caption: "Rentas ordenadas sin estrés",
      sector: "Consultoría y profesionales independientes",
    },
    preset: {
      regime: "NRUS",
      invoices: 20,
      employees: 0,
      planLabel: "Asesoría a personas naturales",
    },
  },
  {
    id: "auditoria",
    index: "07",
    tabLabel: "Auditoría",
    title: "Auditoría interna y control preventivo",
    category: "Control gerencial",
    timeline: "Alcance a medida según volumen",
    summary:
      "Evaluamos procesos administrativos, controles de tesorería y exposición tributaria para fortalecer el respaldo interno antes de escalar o recibir fiscalizaciones.",
    deliverables: [
      "Revisión independiente de comprobantes, detracciones y bancarización.",
      "Matriz de riesgos tributarios, laborales y administrativos.",
      "Evaluación de controles de inventarios, caja y cobranzas.",
      "Informe ejecutivo con recomendaciones accionables para gerencia.",
    ],
    idealFor: "Empresas consolidadas o en expansión que requieren mayor control interno.",
    portrait: {
      src: "/images/propuestas/real/estudio-jibaja/cliente-1.webp",
      alt: "Directivo revisando informe de control interno",
      caption: "Visibilidad antes de crecer",
      sector: "Empresas en expansión · Régimen General",
    },
    preset: {
      regime: "GENERAL",
      invoices: 180,
      employees: 10,
      planLabel: "Auditoría interna",
    },
  },
];

const PLANS: PlanItem[] = [
  {
    id: "emprende",
    name: "Plan Emprende",
    regime: "NRUS",
    regimeLabel: "Nuevo RUS",
    monthlyPrice: 150,
    idealFor: "Pequeños negocios, bodegas y emprendimientos que atienden a consumidor final.",
    invoiceLimit: "Hasta 30 comprobantes / mes",
    features: [
      "Cálculo y guía de cuota mensual NRUS (Cat. 1 o 2)",
      "Revisión ordenada de boletas de venta y compras",
      "Control de topes mensuales para evitar recategorizaciones",
      "Asesoría directa por WhatsApp y correo (24 h)",
    ],
    presetInvoices: 20,
    presetEmployees: 0,
  },
  {
    id: "crecimiento",
    name: "Plan Crecimiento",
    regime: "RER",
    regimeLabel: "Régimen Especial",
    badge: "Más elegido",
    featured: true,
    monthlyPrice: 200,
    idealFor: "Empresas y comercios que emiten facturas y boletas sin DJ Anual.",
    invoiceLimit: "Hasta 100 comprobantes / mes",
    features: [
      "Declaración mensual PDT 621 / Declara Fácil (IGV y Renta)",
      "Validación y presentación de SIRE Compras y Ventas",
      "Asesoría tributaria preventiva frente a SUNAT",
      "Reporte mensual de ventas, compras e impuestos por pagar",
      "Soporte prioritario en oficina o canal digital",
    ],
    presetInvoices: 60,
    presetEmployees: 0,
  },
  {
    id: "empresa",
    name: "Plan Empresa",
    regime: "MYPE",
    regimeLabel: "MYPE Tributario",
    monthlyPrice: 350,
    idealFor: "MYPEs en expansión que requieren estados financieros y declaración anual.",
    invoiceLimit: "Hasta 100 comprobantes / mes",
    features: [
      "Declaración mensual PDT 621 (IGV y pagos a cuenta)",
      "Libros electrónicos (SIRE Compras, Ventas y Diario)",
      "Estados financieros trimestrales y cierre anual",
      "Gestión de Declaración Jurada Anual incluida en el ciclo",
      "Acompañamiento para fraccionamientos y créditos bancarios",
    ],
    presetInvoices: 80,
    presetEmployees: 0,
  },
];

const COMPARISON_ROWS = [
  {
    label: "Declaración mensual SUNAT",
    nrus: "Cuota única",
    rer: "PDT 621",
    mype: "PDT 621",
  },
  {
    label: "Registro de Compras y Ventas (SIRE)",
    nrus: "Archivo guiado",
    rer: true,
    mype: true,
  },
  {
    label: "Asesoría tributaria directa (24 h)",
    nrus: true,
    rer: true,
    mype: true,
  },
  {
    label: "Emisión de facturas y crédito fiscal",
    nrus: false,
    rer: true,
    mype: true,
  },
  {
    label: "Balance y estados financieros",
    nrus: false,
    rer: "Resumen",
    mype: true,
  },
  {
    label: "Declaración Jurada Anual",
    nrus: false,
    rer: false,
    mype: true,
  },
  {
    label: "Add-on planilla electrónica PLAME",
    nrus: "Evaluar migración",
    rer: "Desde S/ 30/trab.",
    mype: "Desde S/ 30/trab.",
  },
] as const;

const REGIMES: Record<TaxRegime, RegimeSpec> = {
  NRUS: {
    id: "NRUS",
    label: "NRUS",
    fullName: "Nuevo RUS",
    planName: "Plan Emprende",
    baseFee: 150,
    description:
      "Cuota mensual fija para pequeños negocios que emiten boletas de venta y tickets a consumidor final.",
    sunatObligations: [
      "Pago mensual de cuota única según categoría de compras e ingresos.",
      "Control estricto del límite mensual para conservar beneficios del NRUS.",
      "Archivo ordenado de boletas y facturas de compra sustentadas.",
    ],
    booksObligation: "Sin obligación de libros electrónicos.",
    annualObligation: "No presenta Declaración Jurada Anual.",
  },
  RER: {
    id: "RER",
    label: "RER",
    fullName: "Régimen Especial de Renta",
    planName: "Plan Crecimiento",
    baseFee: 200,
    description:
      "Ideal para comercios y servicios que emiten facturas y buscan tributación mensual definitiva sin DJ Anual.",
    sunatObligations: [
      "Declaración mensual PDT 621 (IGV 18% y Renta 1.5% pago definitivo).",
      "Propuesta y cierre mensual de SIRE Compras y SIRE Ventas.",
      "Validación de bancarización y control de detracciones si aplica.",
    ],
    booksObligation: "Registro de Compras y Ventas electrónico (SIRE).",
    annualObligation: "No requiere Declaración Jurada Anual.",
  },
  MYPE: {
    id: "MYPE",
    label: "MYPE Tributario",
    fullName: "Régimen MYPE Tributario",
    planName: "Plan Empresa",
    baseFee: 350,
    description:
      "Esquema escalable con tasas progresivas de Renta para empresas que proyectan crecer con crédito y licitaciones.",
    sunatObligations: [
      "Declaración mensual PDT 621 (IGV y pago a cuenta de Renta).",
      "Libros electrónicos obligatorios según nivel de UIT anual.",
      "Cierre contable con estados financieros y cálculo de utilidad tributaria.",
    ],
    booksObligation: "SIRE Compras/Ventas + Libro Diario Simplificado o completo.",
    annualObligation: "Declaración Jurada Anual de Renta.",
  },
  GENERAL: {
    id: "GENERAL",
    label: "Régimen General",
    fullName: "Régimen General",
    planName: "Plan Corporativo",
    baseFee: 650,
    description:
      "Cobertura contable completa sin tope de ingresos ni restricciones de actividad económica.",
    sunatObligations: [
      "PDT 621 mensual con determinación de coeficiente de Renta.",
      "Conciliación bancaria, control de activos fijos y provisiones mensuales.",
      "Control de adiciones, deducciones y respaldo frente a fiscalización.",
    ],
    booksObligation: "Contabilidad completa en libros electrónicos.",
    annualObligation: "Declaración Jurada Anual de Renta y reportes de gerencia.",
  },
};

const TESTIMONIALS: TestimonialItem[] = [
  {
    id: "t1",
    quote:
      "Antes perdíamos horas revisando facturas sueltas y siempre llegábamos con tensión al vencimiento de SUNAT. Con Jibaja tenemos cierre mensual ordenado y respuestas claras el mismo día.",
    author: "Carlos M.",
    role: "Operaciones y compras",
    sector: "Rubro ferretero · Lima",
    serviceTag: "Outsourcing contable",
    photo: "/images/propuestas/real/estudio-jibaja/cliente-1.webp",
    alt: "Retrato de cliente de Estudio Contable Jibaja del rubro comercial",
  },
  {
    id: "t2",
    quote:
      "Nos ayudaron a elegir el régimen adecuado desde que formalizamos el negocio y a ordenar nuestros precios con el crédito fiscal real. El plan fijo mensual nos da total tranquilidad.",
    author: "Andrea R.",
    role: "Administración",
    sector: "Servicios gráficos y merchandising",
    serviceTag: "Plan Crecimiento · RER",
    photo: "/images/propuestas/real/estudio-jibaja/cliente-2.webp",
    alt: "Retrato de clienta de Estudio Contable Jibaja del rubro servicios",
  },
  {
    id: "t3",
    quote:
      "Delegar las planillas y los cierres mensuales nos permitió concentrarnos en atender mejor a nuestros clientes. Explican cada cálculo en español sencillo, sin tecnicismos innecesarios.",
    author: "Diego L.",
    role: "Gerencia MYPE",
    sector: "Comercio y logística",
    serviceTag: "Planillas y tributación",
    photo: "/images/propuestas/real/estudio-jibaja/profile.webp",
    alt: "Retrato de empresario cliente de Estudio Contable Jibaja",
  },
];

function formatPEN(amount: number): string {
  return `S/ ${String(Math.round(amount)).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`;
}

function calcInvoiceAddon(regime: TaxRegime, invoices: number): number {
  if (invoices <= 30) return 0;
  if (invoices <= 100) {
    return regime === "NRUS" ? 40 : 0;
  }
  if (invoices <= 250) {
    return regime === "NRUS" || regime === "RER" ? 90 : 120;
  }
  return regime === "NRUS" || regime === "RER" ? 180 : 240;
}

function calcPayrollFee(employees: number): number {
  if (employees <= 0) return 0;
  if (employees <= 5) return employees * 30;
  if (employees <= 15) return 150 + (employees - 5) * 25;
  return 400 + (employees - 15) * 20;
}

/**
 * Lightweight flat geometric ledger canvas behind the hero (zero neon orbs).
 * Uses subtle orthogonal grid lines and calm traveling balance pulses.
 */
function LedgerGridCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = 0;
    let height = 0;
    let rafId = 0;
    const spacing = 56;

    interface Pulse {
      horizontal: boolean;
      lane: number;
      pos: number;
      speed: number;
      length: number;
      teal: boolean;
    }

    const pulses: Pulse[] = [
      { horizontal: true, lane: 2, pos: 0.1, speed: 0.00018, length: 130, teal: true },
      { horizontal: true, lane: 5, pos: 0.65, speed: 0.00014, length: 110, teal: false },
      { horizontal: true, lane: 8, pos: 0.35, speed: 0.0002, length: 96, teal: true },
      { horizontal: false, lane: 4, pos: 0.25, speed: 0.00016, length: 120, teal: false },
      { horizontal: false, lane: 9, pos: 0.72, speed: 0.00019, length: 100, teal: true },
      { horizontal: false, lane: 14, pos: 0.15, speed: 0.00015, length: 115, teal: false },
    ];

    function resize() {
      if (!canvas || !ctx) return;
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function drawStaticGrid() {
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);

      ctx.strokeStyle = "rgba(77, 188, 179, 0.09)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = spacing; x < width; x += spacing) {
        ctx.moveTo(x + 0.5, 0);
        ctx.lineTo(x + 0.5, height);
      }
      for (let y = spacing; y < height; y += spacing) {
        ctx.moveTo(0, y + 0.5);
        ctx.lineTo(width, y + 0.5);
      }
      ctx.stroke();

      // Subtle ledger tick intersections
      ctx.fillStyle = "rgba(77, 188, 179, 0.18)";
      for (let x = spacing * 2; x < width; x += spacing * 3) {
        for (let y = spacing * 2; y < height; y += spacing * 3) {
          ctx.fillRect(x - 1, y - 1, 3, 3);
        }
      }
    }

    function render(lastTime: number, now: number) {
      if (!ctx) return;
      const dt = Math.min(now - lastTime, 64);
      drawStaticGrid();

      for (const p of pulses) {
        p.pos = (p.pos + p.speed * dt) % 1.2;
        const color = p.teal ? "20, 171, 158" : "114, 168, 240";

        if (p.horizontal) {
          const y = (p.lane * spacing) % Math.max(spacing * 2, height);
          const xEnd = p.pos * (width + p.length);
          const xStart = xEnd - p.length;
          const grad = ctx.createLinearGradient(xStart, y, xEnd, y);
          grad.addColorStop(0, `rgba(${color}, 0)`);
          grad.addColorStop(0.7, `rgba(${color}, 0.42)`);
          grad.addColorStop(1, `rgba(${color}, 0)`);
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(Math.max(0, xStart), y + 0.5);
          ctx.lineTo(Math.min(width, xEnd), y + 0.5);
          ctx.stroke();
        } else {
          const x = (p.lane * spacing) % Math.max(spacing * 2, width);
          const yEnd = p.pos * (height + p.length);
          const yStart = yEnd - p.length;
          const grad = ctx.createLinearGradient(x, yStart, x, yEnd);
          grad.addColorStop(0, `rgba(${color}, 0)`);
          grad.addColorStop(0.7, `rgba(${color}, 0.36)`);
          grad.addColorStop(1, `rgba(${color}, 0)`);
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(x + 0.5, Math.max(0, yStart));
          ctx.lineTo(x + 0.5, Math.min(height, yEnd));
          ctx.stroke();
        }
      }

      rafId = window.requestAnimationFrame((next) => render(now, next));
    }

    resize();
    drawStaticGrid();

    const ro = new ResizeObserver(() => {
      resize();
      if (prefersReduced) drawStaticGrid();
    });
    ro.observe(canvas);

    if (!prefersReduced) {
      const start = performance.now();
      rafId = window.requestAnimationFrame((now) => render(start, now));
    }

    return () => {
      ro.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}

/**
 * Scroll-triggered numeric counter respecting reduced motion.
 */
function AnimatedCounter({
  prefix = "",
  target,
  suffix = "",
}: {
  prefix?: string;
  target: number;
  suffix?: string;
}) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const isInView = useInView(ref, { once: true, amount: 0.15 });
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    if (!isInView) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      setDisplayValue(target);
      return;
    }

    let rafId = 0;
    const duration = 1100;
    const startTime = performance.now();

    const step = (now: number) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(Math.round(eased * target));
      if (progress < 1) {
        rafId = window.requestAnimationFrame(step);
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [isInView, target]);

  return (
    <span ref={ref} className="tabular-nums">
      {prefix}
      {displayValue}
      {suffix}
    </span>
  );
}

function ComparisonCell({ value }: { value: boolean | string }) {
  if (typeof value === "boolean") {
    return value ? (
      <span
        className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#E8F7F5] text-[#0E7A71]"
        aria-label="Incluido"
      >
        <Check className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
      </span>
    ) : (
      <span className="text-sm text-[#8CA0B8]" aria-label="No aplica">
        —
      </span>
    );
  }
  return (
    <span className="text-[12px] font-medium text-[#2A3F5F]">{value}</span>
  );
}

export function EstudioJibajaProposal() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeServiceId, setActiveServiceId] = useState<ServiceId>("outsourcing");
  const [billingCycle, setBillingCycle] = useState<BillingCycle>("mensual");

  // Interactive Regime & Payroll Estimator state
  const [regime, setRegime] = useState<TaxRegime>("RER");
  const [invoices, setInvoices] = useState<number>(60);
  const [employees, setEmployees] = useState<number>(0);
  const [selectedContext, setSelectedContext] = useState<string | null>(null);
  const [clientName, setClientName] = useState("");
  const [clientPhoneOrEmail, setClientPhoneOrEmail] = useState("");
  const [copiedState, setCopiedState] = useState<"idle" | "copied" | "fallback">("idle");

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileMenuOpen]);

  const activeService = useMemo(
    () => SERVICES.find((s) => s.id === activeServiceId) ?? SERVICES[0],
    [activeServiceId]
  );

  const activeRegime = REGIMES[regime];

  const estimate = useMemo(() => {
    const baseFee = activeRegime.baseFee;
    const volumeAddon = calcInvoiceAddon(regime, invoices);
    const payrollFee = calcPayrollFee(employees);
    const subtotalMonthly = baseFee + volumeAddon + payrollFee;
    const finalMonthly =
      billingCycle === "anual"
        ? Math.round(subtotalMonthly * 0.9)
        : subtotalMonthly;
    const monthlySavings = subtotalMonthly - finalMonthly;
    const annualSavings = monthlySavings * 12;

    let advisoryNote: string | null = null;
    if (regime === "NRUS" && employees > 0) {
      advisoryNote =
        "Con trabajadores en planilla activa, recomendamos evaluar en consulta si corresponde migrar a RER o MYPE Tributario.";
    } else if (regime === "NRUS" && invoices > 100) {
      advisoryNote =
        "Con más de 100 comprobantes al mes es recomendable validar los topes mensuales de compras e ingresos del Nuevo RUS.";
    } else if (regime === "RER" && invoices > 250) {
      advisoryNote =
        "Este volumen operativo suele acompañar un crecimiento hacia MYPE Tributario; podemos proyectar el impacto tributario antes del cambio.";
    }

    const obligations = [
      ...activeRegime.sunatObligations,
      employees > 0
        ? `Planilla electrónica PLAME para ${employees} ${
            employees === 1 ? "trabajador" : "trabajadores"
          }: T-Registro, boletas, AFP/ONP y EsSalud.`
        : "Sin planilla dependiente registrada (0 trabajadores). Se activa cuando incorpores personal.",
    ];

    return {
      baseFee,
      volumeAddon,
      payrollFee,
      subtotalMonthly,
      finalMonthly,
      monthlySavings,
      annualSavings,
      advisoryNote,
      obligations,
    };
  }, [activeRegime, billingCycle, employees, invoices, regime]);

  const diagnosticText = useMemo(() => {
    const headerName = clientName.trim() || "Por confirmar";
    const contactLine = clientPhoneOrEmail.trim() || "No especificado";
    const lines = [
      `DIAGNÓSTICO REFERENCIAL — ${STUDIO.name}`,
      `----------------------------------------`,
      `Contacto: ${headerName} (${contactLine})`,
      selectedContext ? `Punto de partida: ${selectedContext}` : null,
      `Régimen evaluado: ${activeRegime.fullName} (${activeRegime.label})`,
      `Plan sugerido: ${activeRegime.planName}`,
      `Modalidad: ${billingCycle === "anual" ? "Anual (-10%)" : "Mensual"}`,
      `Comprobantes mensuales aprox.: ${invoices}`,
      `Trabajadores en planilla: ${employees}`,
      `----------------------------------------`,
      `Base del régimen: ${formatPEN(estimate.baseFee)}/mes`,
      `Ajuste por volumen: ${formatPEN(estimate.volumeAddon)}/mes`,
      `Gestión planilla PLAME: ${formatPEN(estimate.payrollFee)}/mes`,
      `Estimado total: ${formatPEN(estimate.finalMonthly)}/mes${
        billingCycle === "anual"
          ? ` (ahorro anual estimado: ${formatPEN(estimate.annualSavings)})`
          : ""
      }`,
      `Libros: ${activeRegime.booksObligation}`,
      `DJ Anual: ${activeRegime.annualObligation}`,
      estimate.advisoryNote ? `Nota: ${estimate.advisoryNote}` : null,
      `----------------------------------------`,
      `Oficina: ${STUDIO.address}`,
      `Teléfono: ${STUDIO.phone} | Correo: ${STUDIO.email}`,
    ];
    return lines.filter((line): line is string => line !== null).join("\n");
  }, [
    activeRegime,
    billingCycle,
    clientName,
    clientPhoneOrEmail,
    employees,
    estimate,
    invoices,
    selectedContext,
  ]);

  const whatsappHref = `${STUDIO.whatsappBase}?text=${encodeURIComponent(
    diagnosticText
  )}`;
  const mailtoHref = `${STUDIO.emailHref}?subject=${encodeURIComponent(
    `Diagnóstico ${activeRegime.label} — ${clientName.trim() || "Consulta Web"}`
  )}&body=${encodeURIComponent(diagnosticText)}`;

  function scrollToEstimator(preset: {
    regime: TaxRegime;
    invoices: number;
    employees: number;
    contextLabel: string;
  }) {
    setRegime(preset.regime);
    setInvoices(preset.invoices);
    setEmployees(preset.employees);
    setSelectedContext(preset.contextLabel);
    setCopiedState("idle");

    const section = document.getElementById("cotizar");
    if (section) {
      section.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function handleResetEstimator() {
    setRegime("RER");
    setInvoices(60);
    setEmployees(0);
    setSelectedContext(null);
    setBillingCycle("mensual");
    setCopiedState("idle");
  }

  function handleCopyDiagnostic() {
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      navigator.clipboard
        .writeText(diagnosticText)
        .then(() => {
          setCopiedState("copied");
          window.setTimeout(() => setCopiedState("idle"), 2600);
        })
        .catch(() => setCopiedState("fallback"));
    } else {
      setCopiedState("fallback");
    }
  }

  const invoiceProgress = ((invoices - 10) / (400 - 10)) * 100;
  const employeeProgress = (employees / 25) * 100;

  return (
    <MotionConfig reducedMotion="user">
      <style>{SCOPED_CSS}</style>

      <div
        id="inicio"
        className="min-h-screen w-full overflow-x-clip bg-[#FFFFFF] text-[#0E1C36] selection:bg-[#14AB9E] selection:text-white"
        style={{ fontFamily: "var(--font-dm-sans), 'DM Sans', sans-serif" }}
      >
        {/* 1. STICKY COBALT NAVBAR */}
        <header className="sticky top-0 z-50 border-b border-white/12 bg-[#083480]/95 backdrop-blur-md">
          <div className="mx-auto flex h-[68px] max-w-6xl items-center justify-between gap-4 px-5 sm:h-[74px] sm:px-8 lg:px-10">
            <a
              href="#inicio"
              onClick={() => setMobileMenuOpen(false)}
              className="flex shrink-0 items-center rounded-md py-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4DBCB3]"
              aria-label="Estudio Contable Jibaja - Inicio"
            >
              <Image
                src={STUDIO.logo}
                alt="Logo de Estudio Contable Jibaja"
                width={1280}
                height={487}
                priority
                className="h-8 w-auto object-contain sm:h-9"
              />
            </a>

            <nav
              aria-label="Navegación principal"
              className="hidden items-center gap-4 md:flex lg:gap-7"
            >
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="whitespace-nowrap text-[13px] font-medium text-white/85 transition-colors hover:text-[#4DBCB3]"
                >
                  {link.label}
                </a>
              ))}
              <a
                href="#cotizar"
                className="inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#14AB9E] px-4 text-[13px] font-semibold text-white transition-colors hover:bg-[#109186] focus:outline-none focus-visible:ring-2 focus-visible:ring-white lg:px-5"
              >
                Asesoría gratis
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </nav>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="jibaja-mobile-nav"
              aria-label={mobileMenuOpen ? "Cerrar menú" : "Abrir menú"}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/25 text-white transition-colors hover:bg-white/10 md:hidden"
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
                id="jibaja-mobile-nav"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.24, ease: EASE_CRISP }}
                className="overflow-hidden border-t border-white/12 bg-[#062863] md:hidden"
              >
                <div className="space-y-4 px-5 py-5">
                  <nav aria-label="Navegación móvil" className="flex flex-col">
                    <a
                      href="#inicio"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center justify-between border-b border-white/10 py-3 text-sm font-medium text-white"
                    >
                      <span>Inicio</span>
                      <span
                        className="text-[11px] text-[#4DBCB3]"
                        style={{ fontFamily: "var(--font-mono), monospace" }}
                      >
                        01
                      </span>
                    </a>
                    {NAV_LINKS.map((link, idx) => (
                      <a
                        key={link.href}
                        href={link.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex items-center justify-between border-b border-white/10 py-3 text-sm font-medium text-white/90"
                      >
                        <span>{link.label}</span>
                        <span
                          className="text-[11px] text-[#4DBCB3]"
                          style={{ fontFamily: "var(--font-mono), monospace" }}
                        >
                          0{idx + 2}
                        </span>
                      </a>
                    ))}
                  </nav>

                  <a
                    href="#cotizar"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#14AB9E] text-sm font-semibold text-white transition-colors hover:bg-[#109186]"
                  >
                    Asesoría gratis
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </a>

                  <div className="space-y-1.5 pt-1 text-xs text-white/75">
                    <p>{STUDIO.addressShort}</p>
                    <div className="flex flex-wrap gap-x-4 gap-y-1">
                      <a href={STUDIO.phoneHref} className="text-[#4DBCB3] underline underline-offset-4">
                        {STUDIO.phone}
                      </a>
                      <a href={STUDIO.emailHref} className="text-[#4DBCB3] underline underline-offset-4">
                        {STUDIO.email}
                      </a>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </header>

        <main>
          {/* 2. READY-INSPIRED SPLIT DYNAMIC HERO */}
          <section className="relative overflow-hidden bg-[#083480] text-white">
            <LedgerGridCanvas />

            {/* Subtle top-edge azure highlight bar */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#4DBCB3]/50 to-transparent"
            />

            <div className="relative z-10 mx-auto grid max-w-6xl items-center gap-10 px-5 pt-10 pb-14 sm:px-8 sm:pt-14 sm:pb-16 lg:grid-cols-12 lg:gap-10 lg:px-10 lg:pt-14 lg:pb-0">
              {/* Left Copy Column */}
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.58, ease: EASE_CRISP }}
                className="min-w-0 lg:col-span-7 lg:pb-16"
              >
                <div className="inline-flex items-center gap-2.5 rounded-full border border-[#4DBCB3]/35 bg-[#0A3D94]/80 px-3.5 py-1.5">
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 rounded-full bg-[#14AB9E]"
                  />
                  <span
                    className="text-[11px] font-medium tracking-[0.06em] uppercase text-[#DCE9F8]"
                    style={{ fontFamily: "var(--font-mono), monospace" }}
                  >
                    Jesús María · Lima · Contabilidad MYPE
                  </span>
                </div>

                <h1
                  className="mt-6 text-[2.35rem] leading-[1.06] font-extrabold tracking-[-0.03em] text-white sm:text-5xl lg:text-[3.55rem]"
                  style={{
                    fontFamily: "var(--font-jakarta), 'Plus Jakarta Sans', sans-serif",
                  }}
                >
                  Contabilidad clara, decisiones y{" "}
                  <span className="text-[#4DBCB3]">negocio seguro.</span>
                </h1>

                <p className="mt-5 max-w-xl text-[15.5px] leading-[1.7] text-[#D4E2F4] sm:text-[17px]">
                  Outsourcing contable, declaraciones SUNAT y planillas con{" "}
                  <strong className="font-semibold text-white">
                    planes tributarios claros y a precio fijo para tu Mype
                  </strong>{" "}
                  desde{" "}
                  <span
                    className="font-semibold text-[#4DBCB3]"
                    style={{ fontFamily: "var(--font-mono), monospace" }}
                  >
                    S/ 150
                  </span>{" "}
                  al mes.
                </p>

                <ul className="mt-6 space-y-2.5 text-[14px] text-[#E6EFFA] sm:text-[15px]">
                  {[
                    "Declaraciones mensuales PDT 621 y SIRE presentadas a tiempo",
                    "Honorarios fijos según tu régimen tributario, sin cargos ocultos",
                    "Trato directo en Av. Cuba 254 o vía WhatsApp y correo",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#14AB9E]/20 text-[#4DBCB3]">
                        <Check className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <a
                    href="#planes"
                    className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#14AB9E] px-6 text-[14px] font-semibold text-white transition-colors hover:bg-[#109186] focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  >
                    Ver planes desde S/ 150
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                  <a
                    href="#cotizar"
                    className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/5 px-6 text-[14px] font-semibold text-white transition-colors hover:border-[#4DBCB3] hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4DBCB3]"
                  >
                    <Calculator className="h-4 w-4 text-[#4DBCB3]" aria-hidden="true" />
                    Evaluar mi régimen
                  </a>
                </div>

                <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/15 pt-5 text-[12.5px] text-[#C8DAF0]">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-[#4DBCB3]" aria-hidden="true" />
                    {STUDIO.addressShort}
                  </span>
                  <a
                    href={STUDIO.phoneHref}
                    className="inline-flex items-center gap-1.5 tabular-nums transition-colors hover:text-white"
                    style={{ fontFamily: "var(--font-mono), monospace" }}
                  >
                    <Phone className="h-3.5 w-3.5 text-[#4DBCB3]" aria-hidden="true" />
                    {STUDIO.phone}
                  </a>
                  <a
                    href={STUDIO.emailHref}
                    className="inline-flex items-center gap-1.5 transition-colors hover:text-white"
                  >
                    <Mail className="h-3.5 w-3.5 text-[#4DBCB3]" aria-hidden="true" />
                    {STUDIO.email}
                  </a>
                </div>
              </motion.div>

              {/* Right Layered Visual Showcase */}
              <motion.div
                initial={{ opacity: 0, y: 22 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.68, delay: 0.1, ease: EASE_CRISP }}
                className="relative mx-auto w-full max-w-[440px] lg:col-span-5 lg:max-w-none"
              >
                {/* Grounded architectural frame for founder cutout */}
                <div className="relative overflow-hidden rounded-t-3xl rounded-b-2xl border border-[#4DBCB3]/35 bg-[#0A3A8C] pt-6 sm:pt-8 lg:rounded-b-none lg:border-b-0">
                  {/* Flat architectural accent stripes behind portrait */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-0 right-0 h-full w-1/3 border-l border-white/10 bg-[#0D44A3]/55"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#062863]/90 via-[#062863]/40 to-transparent"
                  />

                  {/* Top-right price cue chip */}
                  <div className="absolute top-4 right-4 z-20 rounded-xl border border-[#D7E5F2] bg-white px-3.5 py-2 text-[#0E1C36] shadow-lg">
                    <p
                      className="text-[10px] font-semibold tracking-[0.08em] uppercase text-[#2E5AA6]"
                      style={{ fontFamily: "var(--font-mono), monospace" }}
                    >
                      Planes Mype
                    </p>
                    <p
                      className="mt-0.5 text-[15px] font-bold tabular-nums text-[#083480]"
                      style={{ fontFamily: "var(--font-mono), monospace" }}
                    >
                      S/ 150 · 200 · 350
                    </p>
                  </div>

                  <div className="relative z-10 mx-auto flex aspect-[3/3.65] w-full items-end justify-center px-4 sm:aspect-[3/3.55] sm:px-6">
                    <Image
                      src={STUDIO.founderPhoto}
                      alt="Jhonny Jibaja, director de Estudio Contable Jibaja"
                      width={768}
                      height={1024}
                      priority
                      className="h-full w-full object-contain object-bottom drop-shadow-[0_14px_24px_rgba(4,22,58,0.45)]"
                    />
                  </div>

                  {/* Subtle grounded caption bar at bottom of portrait frame */}
                  <div className="absolute right-4 bottom-4 left-4 z-20 flex items-center justify-between rounded-xl border border-white/20 bg-[#062863]/90 px-4 py-2.5 backdrop-blur-sm sm:left-auto sm:w-auto sm:gap-4">
                    <div>
                      <p
                        className="text-[13px] font-bold leading-tight text-white"
                        style={{
                          fontFamily: "var(--font-jakarta), 'Plus Jakarta Sans', sans-serif",
                        }}
                      >
                        Jhonny Jibaja
                      </p>
                      <p className="text-[11px] text-[#B8CDE8]">
                        Estudio Contable Jibaja
                      </p>
                    </div>
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#14AB9E] text-white">
                      <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </div>
                </div>

                {/* Floating PIP Frame playing Jibaja's real animated brand video */}
                <div className="mt-4 sm:mt-0 sm:absolute sm:-left-6 sm:bottom-[88px] sm:z-30 sm:w-[208px] lg:-left-6 lg:bottom-[92px] lg:w-[224px]">
                  <div className="overflow-hidden rounded-xl border-2 border-white/90 bg-[#083480] shadow-2xl">
                    <div className="relative aspect-video w-full overflow-hidden bg-[#083480]">
                      <video
                        src={STUDIO.video}
                        poster={STUDIO.videoPoster}
                        autoPlay
                        muted
                        loop
                        playsInline
                        preload="metadata"
                        aria-label="Animación institucional de Estudio Contable Jibaja"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="flex items-center justify-between border-t border-white/15 bg-[#062863] px-3 py-1.5">
                      <span
                        className="text-[10px] font-medium tracking-[0.06em] uppercase text-[#DCE9F8]"
                        style={{ fontFamily: "var(--font-mono), monospace" }}
                      >
                        Identidad · Jibaja
                      </span>
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-full bg-[#14AB9E]"
                      />
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </section>

          {/* 3. REAL CLIENTS INFINITE LOGO MARQUEE + KPI COUNTERS */}
          <section className="border-b border-[#D7E5F2] bg-[#FFFFFF]">
            {/* Marquee strip */}
            <div className="border-b border-[#D7E5F2] py-8">
              <div className="mx-auto max-w-6xl px-5 sm:px-8 lg:px-10">
                <p
                  className="text-center text-[11px] font-semibold tracking-[0.14em] uppercase text-[#2E5AA6]"
                  style={{ fontFamily: "var(--font-mono), monospace" }}
                >
                  Empresas reales que confían su gestión contable a Jibaja
                </p>
              </div>

              <div className="jibaja-marquee-wrap relative mt-6 overflow-hidden">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-white to-transparent sm:w-28"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-white to-transparent sm:w-28"
                />

                <div className="jibaja-marquee-track items-center">
                  {[...CLIENT_LOGOS, ...CLIENT_LOGOS].map((client, idx) => (
                    <div
                      key={`${client.id}-${idx}`}
                      aria-hidden={idx >= CLIENT_LOGOS.length}
                      className={`mr-6 flex shrink-0 items-center gap-3.5 rounded-xl border border-[#E5EEF6] bg-[#F8FBFE] px-5 py-3 transition-colors hover:border-[#14AB9E]/50 hover:bg-white sm:mr-10 ${
                        idx >= CLIENT_LOGOS.length ? "jibaja-marquee-dup" : ""
                      }`}
                    >
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-white p-1.5">
                        <Image
                          src={client.src}
                          alt={idx < CLIENT_LOGOS.length ? client.alt : ""}
                          width={110}
                          height={110}
                          loading="eager"
                          className="h-full w-full object-contain opacity-90"
                        />
                      </div>
                      <div className="min-w-0">
                        <p
                          className="whitespace-nowrap text-[14px] font-bold leading-tight text-[#0E1C36]"
                          style={{
                            fontFamily: "var(--font-jakarta), 'Plus Jakarta Sans', sans-serif",
                          }}
                        >
                          {client.name}
                        </p>
                        <p className="whitespace-nowrap text-[11.5px] text-[#526582]">
                          {client.sector}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Nosotros + Scroll-triggered KPI Counters */}
            <div
              id="nosotros"
              className="mx-auto max-w-6xl px-5 py-14 sm:px-8 sm:py-16 lg:px-10 lg:py-20"
            >
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.5, ease: EASE_CRISP }}
                className="flex flex-col justify-between gap-6 md:flex-row md:items-end"
              >
                <div className="max-w-2xl">
                  <p
                    className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#14AB9E]"
                    style={{ fontFamily: "var(--font-mono), monospace" }}
                  >
                    Nosotros · Método de trabajo
                  </p>
                  <h2
                    className="mt-2.5 text-[1.9rem] leading-[1.12] font-extrabold tracking-[-0.025em] text-[#0E1C36] sm:text-4xl"
                    style={{
                      fontFamily: "var(--font-jakarta), 'Plus Jakarta Sans', sans-serif",
                    }}
                  >
                    Rigor técnico y acompañamiento cercano desde Jesús María
                  </h2>
                </div>
                <p className="max-w-sm text-[14.5px] leading-[1.65] text-[#425470]">
                  Convertimos tus comprobantes, libros y declaraciones en información
                  útil para que tu empresa cumpla sin sobresaltos y decida con claridad.
                </p>
              </motion.div>

              <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
                {KPI_ITEMS.map((kpi, idx) => (
                  <motion.div
                    key={kpi.id}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{
                      duration: 0.48,
                      delay: idx * 0.06,
                      ease: EASE_CRISP,
                    }}
                    className="group relative overflow-hidden rounded-2xl border border-[#D7E5F2] bg-[#F8FBFE] p-6 transition-colors hover:border-[#14AB9E]/60 hover:bg-white"
                  >
                    <div
                      aria-hidden="true"
                      className="absolute inset-x-0 top-0 h-[3px] bg-[#083480] transition-colors group-hover:bg-[#14AB9E]"
                    />
                    <p
                      className="text-[2.15rem] leading-none font-extrabold tracking-[-0.03em] text-[#083480]"
                      style={{
                        fontFamily: "var(--font-jakarta), 'Plus Jakarta Sans', sans-serif",
                      }}
                    >
                      <AnimatedCounter
                        prefix={kpi.prefix}
                        target={kpi.target}
                        suffix={kpi.suffix}
                      />
                    </p>
                    <p
                      className="mt-3 text-[14.5px] font-bold text-[#0E1C36]"
                      style={{
                        fontFamily: "var(--font-jakarta), 'Plus Jakarta Sans', sans-serif",
                      }}
                    >
                      {kpi.label}
                    </p>
                    <p className="mt-1.5 text-[13px] leading-[1.55] text-[#526582]">
                      {kpi.detail}
                    </p>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>

          {/* 4. SLITE-STYLE INTERACTIVE SERVICES EXPLORER */}
          <section
            id="servicios"
            className="border-b border-[#D7E5F2] bg-[#F4F9FD] py-16 sm:py-20 lg:py-24"
          >
            <div className="mx-auto max-w-6xl px-5 sm:px-8 lg:px-10">
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.5, ease: EASE_CRISP }}
                className="flex flex-col justify-between gap-4 md:flex-row md:items-end"
              >
                <div className="max-w-2xl">
                  <p
                    className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#14AB9E]"
                    style={{ fontFamily: "var(--font-mono), monospace" }}
                  >
                    Servicios · 07 especialidades
                  </p>
                  <h2
                    className="mt-2.5 text-[1.9rem] leading-[1.12] font-extrabold tracking-[-0.025em] text-[#0E1C36] sm:text-4xl"
                    style={{
                      fontFamily: "var(--font-jakarta), 'Plus Jakarta Sans', sans-serif",
                    }}
                  >
                    Explora lo que cubrimos para tu empresa
                  </h2>
                </div>
                <p className="max-w-sm text-[14.5px] leading-[1.6] text-[#425470]">
                  Selecciona cada especialidad para revisar entregables, plazos y
                  cargar un estimado directo en el cotizador.
                </p>
              </motion.div>

              <div className="mt-10 overflow-hidden rounded-2xl border border-[#D7E5F2] bg-white shadow-[0_8px_30px_rgba(8,52,128,0.06)] lg:grid lg:grid-cols-12">
                {/* Left Tab Index */}
                <div
                  role="tablist"
                  aria-label="Servicios de Estudio Contable Jibaja"
                  className="jibaja-no-scrollbar flex gap-2 overflow-x-auto border-b border-[#D7E5F2] bg-[#F8FBFE] p-3 lg:col-span-4 lg:flex-col lg:gap-1 lg:overflow-visible lg:border-r lg:border-b-0 lg:p-4"
                >
                  {SERVICES.map((service) => {
                    const isActive = service.id === activeServiceId;
                    return (
                      <button
                        key={service.id}
                        role="tab"
                        id={`tab-${service.id}`}
                        aria-selected={isActive}
                        aria-controls={`panel-${service.id}`}
                        type="button"
                        onClick={() => setActiveServiceId(service.id)}
                        className={`relative flex shrink-0 items-center gap-3 rounded-xl px-4 py-3 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#14AB9E] lg:w-full ${
                          isActive
                            ? "bg-white text-[#083480] shadow-xs lg:bg-[#EEF5FC]"
                            : "text-[#425470] hover:bg-white/70 hover:text-[#0E1C36]"
                        }`}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="activeServiceBar"
                            transition={{ type: "spring", stiffness: 420, damping: 34 }}
                            aria-hidden="true"
                            className="absolute inset-x-3 bottom-0 h-[3px] rounded-full bg-[#083480] lg:inset-x-auto lg:inset-y-2 lg:left-0 lg:h-auto lg:w-[4px]"
                          />
                        )}
                        <span
                          className={`text-[11px] font-semibold tabular-nums ${
                            isActive ? "text-[#14AB9E]" : "text-[#7B8FA8]"
                          }`}
                          style={{ fontFamily: "var(--font-mono), monospace" }}
                        >
                          {service.index}
                        </span>
                        <span
                          className={`whitespace-nowrap text-[13.5px] lg:whitespace-normal ${
                            isActive ? "font-bold text-[#083480]" : "font-medium"
                          }`}
                          style={{
                            fontFamily: "var(--font-jakarta), 'Plus Jakarta Sans', sans-serif",
                          }}
                        >
                          {service.tabLabel}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Right Detail Panel */}
                <div className="p-6 sm:p-8 lg:col-span-8 lg:p-10">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeService.id}
                      id={`panel-${activeService.id}`}
                      role="tabpanel"
                      aria-labelledby={`tab-${activeService.id}`}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.24, ease: EASE_CRISP }}
                      className="flex h-full flex-col justify-between gap-8"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span
                            className="inline-flex items-center rounded-md bg-[#E8F7F5] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#0E7A71]"
                            style={{ fontFamily: "var(--font-mono), monospace" }}
                          >
                            {activeService.category}
                          </span>
                          <span className="inline-flex items-center gap-1.5 rounded-md border border-[#D7E5F2] bg-[#F8FBFE] px-2.5 py-1 text-[12px] font-medium text-[#2E5AA6]">
                            <Clock className="h-3.5 w-3.5 text-[#14AB9E]" aria-hidden="true" />
                            {activeService.timeline}
                          </span>
                        </div>

                        <h3
                          className="mt-4 text-2xl font-extrabold tracking-[-0.02em] text-[#0E1C36] sm:text-[1.85rem]"
                          style={{
                            fontFamily: "var(--font-jakarta), 'Plus Jakarta Sans', sans-serif",
                          }}
                        >
                          {activeService.title}
                        </h3>

                        <p className="mt-3 max-w-2xl text-[15px] leading-[1.7] text-[#425470]">
                          {activeService.summary}
                        </p>

                        <div className="mt-6">
                          <p
                            className="text-[11px] font-semibold tracking-[0.12em] uppercase text-[#2E5AA6]"
                            style={{ fontFamily: "var(--font-mono), monospace" }}
                          >
                            Entregables principales
                          </p>
                          <ul className="mt-3.5 grid gap-3 sm:grid-cols-2">
                            {activeService.deliverables.map((item) => (
                              <li
                                key={item}
                                className="flex items-start gap-2.5 rounded-xl border border-[#E5EEF6] bg-[#F8FBFE] p-3.5 text-[13.5px] leading-[1.5] text-[#1A2F4F]"
                              >
                                <CheckCircle2
                                  className="mt-0.5 h-4 w-4 shrink-0 text-[#14AB9E]"
                                  aria-hidden="true"
                                />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      {/* Bottom context strip with real client portrait */}
                      <div className="flex flex-col justify-between gap-5 border-t border-[#D7E5F2] pt-6 sm:flex-row sm:items-center">
                        <div className="flex items-center gap-3.5">
                          <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-[#D7E5F2] bg-[#F4F9FD]">
                            <Image
                              src={activeService.portrait.src}
                              alt={activeService.portrait.alt}
                              width={112}
                              height={112}
                              className="h-full w-full object-cover object-top"
                            />
                          </div>
                          <div>
                            <p
                              className="text-[13px] font-bold text-[#0E1C36]"
                              style={{
                                fontFamily: "var(--font-jakarta), 'Plus Jakarta Sans', sans-serif",
                              }}
                            >
                              {activeService.portrait.caption}
                            </p>
                            <p className="text-[12px] text-[#526582]">
                              {activeService.portrait.sector}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            scrollToEstimator({
                              regime: activeService.preset.regime,
                              invoices: activeService.preset.invoices,
                              employees: activeService.preset.employees,
                              contextLabel: `Servicio: ${activeService.preset.planLabel}`,
                            })
                          }
                          className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#083480] px-5 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#14AB9E] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#14AB9E]"
                        >
                          Cotizar este servicio
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </section>

          {/* 5. FIXED-PRICE MYPE PLANS (S/ 150, S/ 200, S/ 350) */}
          <section
            id="planes"
            className="border-b border-[#D7E5F2] bg-[#FFFFFF] py-16 sm:py-20 lg:py-24"
          >
            <div className="mx-auto max-w-6xl px-5 sm:px-8 lg:px-10">
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.5, ease: EASE_CRISP }}
                className="mx-auto max-w-2xl text-center"
              >
                <p
                  className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#14AB9E]"
                  style={{ fontFamily: "var(--font-mono), monospace" }}
                >
                  Planes Mype · Tarifas transparentes
                </p>
                <h2
                  className="mt-2.5 text-[1.9rem] leading-[1.12] font-extrabold tracking-[-0.025em] text-[#0E1C36] sm:text-4xl"
                  style={{
                    fontFamily: "var(--font-jakarta), 'Plus Jakarta Sans', sans-serif",
                  }}
                >
                  Planes tributarios claros y a precio fijo para tu Mype
                </h2>
                <p className="mt-3.5 text-[15px] leading-[1.65] text-[#425470]">
                  Sin contratos confusos ni cargos inesperados al cierre del mes.
                  Elige tu régimen base y personalízalo según tu volumen real.
                </p>

                {/* Billing Toggle with layoutId */}
                <div
                  role="group"
                  aria-label="Frecuencia de pago"
                  className="mt-7 inline-flex items-center rounded-xl border border-[#D7E5F2] bg-[#F4F9FD] p-1"
                >
                  {(["mensual", "anual"] as const).map((cycle) => {
                    const active = billingCycle === cycle;
                    return (
                      <button
                        key={cycle}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setBillingCycle(cycle)}
                        className={`relative flex items-center gap-2 rounded-lg px-4 py-2 text-[13px] font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#14AB9E] ${
                          active ? "text-white" : "text-[#425470] hover:text-[#0E1C36]"
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="billingTogglePill"
                            transition={{ type: "spring", stiffness: 420, damping: 32 }}
                            className="absolute inset-0 rounded-lg bg-[#083480]"
                          />
                        )}
                        <span className="relative z-10 capitalize">{cycle}</span>
                        {cycle === "anual" && (
                          <span
                            className={`relative z-10 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              active
                                ? "bg-[#14AB9E] text-white"
                                : "bg-[#E8F7F5] text-[#0E7A71]"
                            }`}
                            style={{ fontFamily: "var(--font-mono), monospace" }}
                          >
                            -10%
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </motion.div>

              {/* 3 Pricing Tier Cards */}
              <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
                {PLANS.map((plan, idx) => {
                  const displayedPrice =
                    billingCycle === "anual"
                      ? Math.round(plan.monthlyPrice * 0.9)
                      : plan.monthlyPrice;
                  const annualTotal = displayedPrice * 12;

                  return (
                    <motion.article
                      key={plan.id}
                      initial={{ opacity: 0, y: 18 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.15 }}
                      transition={{
                        duration: 0.48,
                        delay: idx * 0.06,
                        ease: EASE_CRISP,
                      }}
                      className={`relative flex flex-col justify-between overflow-hidden rounded-2xl border p-6 sm:p-7 ${
                        plan.featured
                          ? "border-2 border-[#083480] bg-[#FFFFFF] shadow-[0_14px_40px_rgba(8,52,128,0.12)]"
                          : "border-[#D7E5F2] bg-[#F8FBFE]"
                      }`}
                    >
                      {plan.featured && (
                        <div className="absolute inset-x-0 top-0 h-1.5 bg-[#14AB9E]" />
                      )}

                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p
                              className="text-[11px] font-semibold tracking-[0.1em] uppercase text-[#2E5AA6]"
                              style={{ fontFamily: "var(--font-mono), monospace" }}
                            >
                              {plan.regimeLabel}
                            </p>
                            <h3
                              className="mt-1 text-xl font-extrabold text-[#0E1C36]"
                              style={{
                                fontFamily: "var(--font-jakarta), 'Plus Jakarta Sans', sans-serif",
                              }}
                            >
                              {plan.name}
                            </h3>
                          </div>
                          {plan.badge && (
                            <span className="inline-flex shrink-0 items-center rounded-full bg-[#14AB9E] px-2.5 py-1 text-[11px] font-bold text-white">
                              {plan.badge}
                            </span>
                          )}
                        </div>

                        <p className="mt-3 text-[13.5px] leading-[1.6] text-[#425470]">
                          {plan.idealFor}
                        </p>

                        <div className="mt-6 border-y border-[#D7E5F2] py-5">
                          <div className="flex items-baseline gap-1.5">
                            <span
                              className="text-[2.35rem] leading-none font-extrabold tracking-[-0.03em] tabular-nums text-[#083480]"
                              style={{
                                fontFamily: "var(--font-jakarta), 'Plus Jakarta Sans', sans-serif",
                              }}
                            >
                              {formatPEN(displayedPrice)}
                            </span>
                            <span className="text-[13px] font-medium text-[#526582]">
                              / mes
                            </span>
                          </div>
                          <p
                            className="mt-1.5 text-[11.5px] text-[#526582]"
                            style={{ fontFamily: "var(--font-mono), monospace" }}
                          >
                            {billingCycle === "anual"
                              ? `Facturado anual: ${formatPEN(annualTotal)} (ahorras ${formatPEN(
                                  (plan.monthlyPrice - displayedPrice) * 12
                                )})`
                              : `${plan.invoiceLimit}`}
                          </p>
                        </div>

                        <ul className="mt-6 space-y-3">
                          {plan.features.map((feat) => (
                            <li
                              key={feat}
                              className="flex items-start gap-2.5 text-[13.5px] leading-[1.5] text-[#1A2F4F]"
                            >
                              <span
                                className={`mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                                  plan.featured
                                    ? "bg-[#14AB9E]/15 text-[#0E7A71]"
                                    : "bg-[#E7F0FA] text-[#083480]"
                                }`}
                              >
                                <Check className="h-3 w-3 stroke-[2.5]" aria-hidden="true" />
                              </span>
                              <span>{feat}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          scrollToEstimator({
                            regime: plan.regime,
                            invoices: plan.presetInvoices,
                            employees: plan.presetEmployees,
                            contextLabel: `${plan.name} (${plan.regimeLabel})`,
                          })
                        }
                        className={`mt-8 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl text-[14px] font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#14AB9E] ${
                          plan.featured
                            ? "bg-[#14AB9E] text-white hover:bg-[#109186]"
                            : "border border-[#083480]/25 bg-white text-[#083480] hover:border-[#083480] hover:bg-[#083480] hover:text-white"
                        }`}
                      >
                        Seleccionar plan
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </motion.article>
                  );
                })}
              </div>

              {/* Clean Ready-style Comparison Matrix */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.5, ease: EASE_CRISP }}
                className="mt-12 overflow-hidden rounded-2xl border border-[#D7E5F2] bg-white"
              >
                <div className="flex flex-col justify-between gap-2 border-b border-[#D7E5F2] bg-[#F8FBFE] px-5 py-4 sm:flex-row sm:items-center sm:px-6">
                  <p
                    className="text-[13.5px] font-bold text-[#0E1C36]"
                    style={{
                      fontFamily: "var(--font-jakarta), 'Plus Jakarta Sans', sans-serif",
                    }}
                  >
                    Comparativa rápida por régimen tributario
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      scrollToEstimator({
                        regime: "GENERAL",
                        invoices: 150,
                        employees: 5,
                        contextLabel: "Consulta Régimen General",
                      })
                    }
                    className="inline-flex items-center gap-1 self-start text-[12.5px] font-semibold text-[#083480] underline decoration-[#14AB9E] decoration-2 underline-offset-4 transition-colors hover:text-[#14AB9E] sm:self-auto"
                  >
                    ¿Régimen General? Evaluar aquí
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[600px] border-collapse text-left">
                    <thead>
                      <tr className="border-b border-[#D7E5F2] text-[12px] font-bold text-[#0E1C36]">
                        <th className="px-6 py-3.5">Qué incluye</th>
                        <th className="px-4 py-3.5 text-center">
                          Emprende · NRUS
                        </th>
                        <th className="bg-[#F4F9FD] px-4 py-3.5 text-center text-[#083480]">
                          Crecimiento · RER
                        </th>
                        <th className="px-4 py-3.5 text-center">
                          Empresa · MYPE
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E7EFF7] text-[13px]">
                      {COMPARISON_ROWS.map((row) => (
                        <tr key={row.label} className="hover:bg-[#FAFDFE]">
                          <td className="px-6 py-3.5 font-medium text-[#1A2F4F]">
                            {row.label}
                          </td>
                          <td className="px-4 py-3.5 text-center">
                            <ComparisonCell value={row.nrus} />
                          </td>
                          <td className="bg-[#F4F9FD]/75 px-4 py-3.5 text-center">
                            <ComparisonCell value={row.rer} />
                          </td>
                          <td className="px-4 py-3.5 text-center">
                            <ComparisonCell value={row.mype} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </motion.div>

              <p className="mt-4 text-center text-[12px] text-[#526582]">
                Los precios base cubren la contabilidad y declaraciones del régimen elegido.
                La planilla electrónica PLAME y volúmenes superiores se calculan transparentemente en el estimador inferior.
              </p>
            </div>
          </section>

          {/* 6. INTERACTIVE REGIME & PAYROLL ESTIMATOR */}
          <section
            id="cotizar"
            className="jibaja-cobalt-grid relative overflow-hidden bg-[#083480] py-16 text-white sm:py-20 lg:py-24"
          >
            <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8 lg:px-10">
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.5, ease: EASE_CRISP }}
                className="flex flex-col justify-between gap-4 md:flex-row md:items-end"
              >
                <div className="max-w-2xl">
                  <p
                    className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#4DBCB3]"
                    style={{ fontFamily: "var(--font-mono), monospace" }}
                  >
                    Simulador interactivo · En vivo
                  </p>
                  <h2
                    className="mt-2.5 text-[1.9rem] leading-[1.12] font-extrabold tracking-[-0.025em] text-white sm:text-4xl"
                    style={{
                      fontFamily: "var(--font-jakarta), 'Plus Jakarta Sans', sans-serif",
                    }}
                  >
                    Estima tu régimen, planilla y honorario mensual
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={handleResetEstimator}
                  className="inline-flex h-10 items-center gap-2 self-start rounded-lg border border-white/25 bg-white/5 px-4 text-[12.5px] font-medium text-white/90 transition-colors hover:border-[#4DBCB3] hover:text-white md:self-auto"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Restablecer cálculo
                </button>
              </motion.div>

              <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-7">
                {/* Left Controls Panel */}
                <div className="rounded-2xl border border-[#D7E5F2] bg-white p-6 text-[#0E1C36] shadow-xl sm:p-8 lg:col-span-7">
                  {selectedContext && (
                    <div className="mb-6 flex items-center justify-between gap-3 rounded-xl border border-[#14AB9E]/35 bg-[#E8F7F5] px-4 py-2.5 text-[13px] text-[#0E5E58]">
                      <span className="inline-flex items-center gap-2 font-medium">
                        <Sparkles className="h-4 w-4 text-[#14AB9E]" aria-hidden="true" />
                        Precargado: <strong>{selectedContext}</strong>
                      </span>
                      <button
                        type="button"
                        onClick={() => setSelectedContext(null)}
                        className="text-[11.5px] font-semibold underline underline-offset-2 hover:text-[#083480]"
                      >
                        Quitar
                      </button>
                    </div>
                  )}

                  {/* Step 1: Regime Selector */}
                  <div>
                    <label
                      className="block text-[12px] font-bold tracking-[0.06em] uppercase text-[#2E5AA6]"
                      style={{ fontFamily: "var(--font-mono), monospace" }}
                    >
                      1. Selecciona tu régimen tributario
                    </label>
                    <div
                      role="group"
                      aria-label="Régimen tributario"
                      className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4"
                    >
                      {(["NRUS", "RER", "MYPE", "GENERAL"] as const).map((rId) => {
                        const isSelected = regime === rId;
                        return (
                          <button
                            key={rId}
                            type="button"
                            aria-pressed={isSelected}
                            onClick={() => setRegime(rId)}
                            className={`relative rounded-xl border px-3 py-3 text-center text-[13px] font-bold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#14AB9E] ${
                              isSelected
                                ? "border-[#083480] text-white"
                                : "border-[#D7E5F2] bg-[#F8FBFE] text-[#1A2F4F] hover:border-[#2E5AA6]"
                            }`}
                          >
                            {isSelected && (
                              <motion.span
                                layoutId="regimeSelectPill"
                                transition={{ type: "spring", stiffness: 420, damping: 32 }}
                                className="absolute inset-0 rounded-[11px] bg-[#083480]"
                              />
                            )}
                            <span className="relative z-10 block">
                              {REGIMES[rId].label === "MYPE Tributario"
                                ? "MYPE"
                                : REGIMES[rId].label === "Régimen General"
                                  ? "General"
                                  : REGIMES[rId].label}
                            </span>
                            <span
                              className={`relative z-10 mt-0.5 block text-[10.5px] font-medium tabular-nums ${
                                isSelected ? "text-[#4DBCB3]" : "text-[#526582]"
                              }`}
                              style={{ fontFamily: "var(--font-mono), monospace" }}
                            >
                              desde {formatPEN(REGIMES[rId].baseFee)}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                    <p className="mt-2.5 text-[13px] leading-[1.55] text-[#526582]">
                      {activeRegime.description}
                    </p>
                  </div>

                  {/* Step 2: Monthly Invoice Volume Slider */}
                  <div className="mt-7 border-t border-[#E5EEF6] pt-6">
                    <div className="flex items-center justify-between gap-4">
                      <label
                        htmlFor="jibaja-invoices"
                        className="flex items-center gap-2 text-[12px] font-bold tracking-[0.06em] uppercase text-[#2E5AA6]"
                        style={{ fontFamily: "var(--font-mono), monospace" }}
                      >
                        <FileSpreadsheet className="h-4 w-4 text-[#14AB9E]" aria-hidden="true" />
                        2. Comprobantes al mes
                      </label>
                      <span
                        className="rounded-lg bg-[#F4F9FD] px-3 py-1 text-[14px] font-bold tabular-nums text-[#083480]"
                        style={{ fontFamily: "var(--font-mono), monospace" }}
                      >
                        {invoices} {invoices === 400 ? "+" : ""}
                      </span>
                    </div>

                    <div className="mt-4">
                      <input
                        id="jibaja-invoices"
                        type="range"
                        min={10}
                        max={400}
                        step={10}
                        value={invoices}
                        onChange={(e) => setInvoices(Number(e.target.value))}
                        className="jibaja-range"
                        style={{
                          background: `linear-gradient(to right, #14AB9E ${invoiceProgress}%, #D7E5F2 ${invoiceProgress}%)`,
                        }}
                      />
                      <div
                        className="mt-2 flex justify-between text-[11px] tabular-nums text-[#647896]"
                        style={{ fontFamily: "var(--font-mono), monospace" }}
                      >
                        <span>10</span>
                        <span>100</span>
                        <span>250</span>
                        <span>400+</span>
                      </div>
                    </div>
                  </div>

                  {/* Step 3: Payroll Employees Slider */}
                  <div className="mt-7 border-t border-[#E5EEF6] pt-6">
                    <div className="flex items-center justify-between gap-4">
                      <label
                        htmlFor="jibaja-employees"
                        className="flex items-center gap-2 text-[12px] font-bold tracking-[0.06em] uppercase text-[#2E5AA6]"
                        style={{ fontFamily: "var(--font-mono), monospace" }}
                      >
                        <Users className="h-4 w-4 text-[#14AB9E]" aria-hidden="true" />
                        3. Trabajadores en planilla (PLAME)
                      </label>
                      <span
                        className="rounded-lg bg-[#F4F9FD] px-3 py-1 text-[14px] font-bold tabular-nums text-[#083480]"
                        style={{ fontFamily: "var(--font-mono), monospace" }}
                      >
                        {employees}{" "}
                        {employees === 1 ? "trab." : "trabs."}
                      </span>
                    </div>

                    <div className="mt-4">
                      <input
                        id="jibaja-employees"
                        type="range"
                        min={0}
                        max={25}
                        step={1}
                        value={employees}
                        onChange={(e) => setEmployees(Number(e.target.value))}
                        className="jibaja-range"
                        style={{
                          background: `linear-gradient(to right, #14AB9E ${employeeProgress}%, #D7E5F2 ${employeeProgress}%)`,
                        }}
                      />
                      <div
                        className="mt-2 flex justify-between text-[11px] tabular-nums text-[#647896]"
                        style={{ fontFamily: "var(--font-mono), monospace" }}
                      >
                        <span>0 (sin planilla)</span>
                        <span>10</span>
                        <span>25</span>
                      </div>
                    </div>
                  </div>

                  {/* Step 4: Optional personalization for ready-to-send diagnostic */}
                  <div className="mt-7 border-t border-[#E5EEF6] pt-6">
                    <p
                      className="text-[12px] font-bold tracking-[0.06em] uppercase text-[#2E5AA6]"
                      style={{ fontFamily: "var(--font-mono), monospace" }}
                    >
                      4. Modalidad y datos opcionales
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      {(["mensual", "anual"] as const).map((cycle) => {
                        const active = billingCycle === cycle;
                        return (
                          <button
                            key={cycle}
                            type="button"
                            aria-pressed={active}
                            onClick={() => setBillingCycle(cycle)}
                            className={`relative inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-[12.5px] font-semibold transition-colors ${
                              active
                                ? "border-[#14AB9E] bg-[#E8F7F5] text-[#0E5E58]"
                                : "border-[#D7E5F2] bg-white text-[#425470] hover:border-[#2E5AA6]"
                            }`}
                          >
                            {cycle === "mensual" ? "Pago mensual" : "Pago anual (-10%)"}
                          </button>
                        );
                      })}
                    </div>

                    <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="jibaja-client-name"
                          className="mb-1 block text-[12px] font-medium text-[#425470]"
                        >
                          Nombre o razón social (opcional)
                        </label>
                        <input
                          id="jibaja-client-name"
                          type="text"
                          value={clientName}
                          onChange={(e) => setClientName(e.target.value)}
                          placeholder="Ej. Ferretería San Martín"
                          className="h-11 w-full rounded-xl border border-[#D7E5F2] bg-[#F8FBFE] px-3.5 text-[13.5px] text-[#0E1C36] placeholder:text-[#8CA0B8] focus:border-[#14AB9E] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#14AB9E]/20"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="jibaja-client-contact"
                          className="mb-1 block text-[12px] font-medium text-[#425470]"
                        >
                          WhatsApp o correo (opcional)
                        </label>
                        <input
                          id="jibaja-client-contact"
                          type="text"
                          value={clientPhoneOrEmail}
                          onChange={(e) => setClientPhoneOrEmail(e.target.value)}
                          placeholder="Ej. 982 000 000"
                          className="h-11 w-full rounded-xl border border-[#D7E5F2] bg-[#F8FBFE] px-3.5 text-[13.5px] text-[#0E1C36] placeholder:text-[#8CA0B8] focus:border-[#14AB9E] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#14AB9E]/20"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Live Diagnostic Readout */}
                <div className="flex flex-col justify-between rounded-2xl border border-white/18 bg-[#062863] p-6 sm:p-8 lg:col-span-5">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="inline-flex items-center gap-2 rounded-full border border-[#4DBCB3]/35 bg-[#0B3B8C] px-3 py-1 text-[10.5px] font-semibold tracking-[0.08em] uppercase text-[#DCE9F8]"
                        style={{ fontFamily: "var(--font-mono), monospace" }}
                      >
                        <FileCheck2 className="h-3.5 w-3.5 text-[#4DBCB3]" aria-hidden="true" />
                        Diagnóstico sugerido
                      </span>
                      <span
                        className="text-[11px] font-semibold text-[#4DBCB3]"
                        style={{ fontFamily: "var(--font-mono), monospace" }}
                      >
                        {activeRegime.label}
                      </span>
                    </div>

                    <h3
                      className="mt-4 text-2xl font-extrabold text-white"
                      style={{
                        fontFamily: "var(--font-jakarta), 'Plus Jakarta Sans', sans-serif",
                      }}
                    >
                      {activeRegime.planName}
                    </h3>
                    <p className="mt-1 text-[13px] text-[#C8DAF0]">
                      {activeRegime.fullName} · {invoices} comprobantes · {employees}{" "}
                      {employees === 1 ? "trabajador" : "trabajadores"}
                    </p>

                    <div className="mt-6 rounded-xl border border-white/12 bg-[#083480] p-5">
                      <p
                        className="text-[11px] uppercase tracking-[0.1em] text-[#B8CDE8]"
                        style={{ fontFamily: "var(--font-mono), monospace" }}
                      >
                        Honorario mensual estimado
                      </p>
                      <div className="mt-1.5 flex items-baseline gap-2">
                        <span
                          className="text-[2.6rem] leading-none font-extrabold tabular-nums text-white"
                          style={{
                            fontFamily: "var(--font-jakarta), 'Plus Jakarta Sans', sans-serif",
                          }}
                        >
                          {formatPEN(estimate.finalMonthly)}
                        </span>
                        <span className="text-[14px] text-[#B8CDE8]">/ mes</span>
                      </div>
                      {billingCycle === "anual" && (
                        <p
                          className="mt-2 text-[12px] font-medium text-[#4DBCB3]"
                          style={{ fontFamily: "var(--font-mono), monospace" }}
                        >
                          Ahorras {formatPEN(estimate.annualSavings)} al año (-10%)
                        </p>
                      )}

                      <dl className="mt-4 space-y-1.5 border-t border-white/12 pt-3.5 text-[12.5px] text-[#DCE9F8]">
                        <div className="flex justify-between">
                          <dt>Base {activeRegime.planName}</dt>
                          <dd
                            className="font-semibold tabular-nums"
                            style={{ fontFamily: "var(--font-mono), monospace" }}
                          >
                            {formatPEN(estimate.baseFee)}
                          </dd>
                        </div>
                        <div className="flex justify-between">
                          <dt>Ajuste por volumen ({invoices} comp.)</dt>
                          <dd
                            className="font-semibold tabular-nums"
                            style={{ fontFamily: "var(--font-mono), monospace" }}
                          >
                            +{formatPEN(estimate.volumeAddon)}
                          </dd>
                        </div>
                        <div className="flex justify-between">
                          <dt>Planilla PLAME ({employees} trab.)</dt>
                          <dd
                            className="font-semibold tabular-nums"
                            style={{ fontFamily: "var(--font-mono), monospace" }}
                          >
                            +{formatPEN(estimate.payrollFee)}
                          </dd>
                        </div>
                      </dl>
                    </div>

                    {estimate.advisoryNote && (
                      <div className="mt-4 rounded-xl border border-[#4DBCB3]/40 bg-[#14AB9E]/15 p-3.5 text-[12.5px] leading-[1.55] text-[#E8FAF8]">
                        <strong className="font-semibold text-[#4DBCB3]">
                          Recomendación:
                        </strong>{" "}
                        {estimate.advisoryNote}
                      </div>
                    )}

                    <div className="mt-5">
                      <p
                        className="text-[11px] font-semibold tracking-[0.1em] uppercase text-[#4DBCB3]"
                        style={{ fontFamily: "var(--font-mono), monospace" }}
                      >
                        Obligaciones SUNAT clave
                      </p>
                      <ul className="mt-2.5 space-y-2 text-[12.5px] leading-[1.5] text-[#DCE9F8]">
                        {estimate.obligations.map((ob) => (
                          <li key={ob} className="flex items-start gap-2">
                            <Check
                              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#4DBCB3]"
                              aria-hidden="true"
                            />
                            <span>{ob}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Direct Diagnostic Actions */}
                  <div className="mt-7 space-y-2.5 border-t border-white/15 pt-5">
                    <a
                      href={whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#14AB9E] text-[13.5px] font-semibold text-white transition-colors hover:bg-[#109186]"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      Enviar diagnóstico por WhatsApp
                    </a>
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      <a
                        href={mailtoHref}
                        className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/5 px-3 text-[12.5px] font-semibold text-white transition-colors hover:border-[#4DBCB3] hover:bg-white/10"
                      >
                        <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                        Enviar por correo
                      </a>
                      <button
                        type="button"
                        onClick={handleCopyDiagnostic}
                        className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/5 px-3 text-[12.5px] font-semibold text-white transition-colors hover:border-[#4DBCB3] hover:bg-white/10"
                      >
                        {copiedState === "copied" ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-[#4DBCB3]" aria-hidden="true" />
                            Resumen copiado
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                            Copiar resumen
                          </>
                        )}
                      </button>
                    </div>
                    {copiedState === "fallback" && (
                      <p className="text-center text-[11.5px] text-[#4DBCB3]">
                        Tu navegador restringió el portapapeles; usa WhatsApp o correo para enviar tu resumen.
                      </p>
                    )}
                    <p className="pt-1 text-center text-[11px] leading-[1.45] text-[#A9C2E3]">
                      Estimación referencial. La tarifa definitiva se confirma tras revisar el estado documental en consulta.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 7A. TESTIMONIALS (REAL CLIENT PORTRAITS, AUTHENTIC SPANISH) */}
          <section
            id="clientes"
            className="border-b border-[#D7E5F2] bg-[#F4F9FD] py-16 sm:py-20 lg:py-24"
          >
            <div className="mx-auto max-w-6xl px-5 sm:px-8 lg:px-10">
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.5, ease: EASE_CRISP }}
                className="flex flex-col justify-between gap-4 md:flex-row md:items-end"
              >
                <div className="max-w-2xl">
                  <p
                    className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#14AB9E]"
                    style={{ fontFamily: "var(--font-mono), monospace" }}
                  >
                    Clientes · Respaldo real
                  </p>
                  <h2
                    className="mt-2.5 text-[1.9rem] leading-[1.12] font-extrabold tracking-[-0.025em] text-[#0E1C36] sm:text-4xl"
                    style={{
                      fontFamily: "var(--font-jakarta), 'Plus Jakarta Sans', sans-serif",
                    }}
                  >
                    Lo que valoran quienes trabajan con nosotros
                  </h2>
                </div>
                <p className="max-w-sm text-[14.5px] leading-[1.6] text-[#425470]">
                  Acompañamos operaciones reales en comercio, servicios gráficos,
                  gastronomía, lavandería y transporte.
                </p>
              </motion.div>

              <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
                {TESTIMONIALS.map((item, idx) => (
                  <motion.blockquote
                    key={item.id}
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{
                      duration: 0.48,
                      delay: idx * 0.07,
                      ease: EASE_CRISP,
                    }}
                    className="flex flex-col justify-between rounded-2xl border border-[#D7E5F2] bg-white p-6 shadow-[0_6px_22px_rgba(8,52,128,0.04)] sm:p-7"
                  >
                    <div>
                      <span
                        className="inline-flex rounded-md bg-[#E8F7F5] px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#0E7A71]"
                        style={{ fontFamily: "var(--font-mono), monospace" }}
                      >
                        {item.serviceTag}
                      </span>
                      <p className="mt-4 text-[14.5px] leading-[1.7] text-[#1A2F4F]">
                        &ldquo;{item.quote}&rdquo;
                      </p>
                    </div>

                    <footer className="mt-6 flex items-center gap-3.5 border-t border-[#E5EEF6] pt-5">
                      <div className="h-12 w-12 shrink-0 overflow-hidden rounded-full border border-[#D7E5F2] bg-[#F4F9FD]">
                        <Image
                          src={item.photo}
                          alt={item.alt}
                          width={96}
                          height={96}
                          className="h-full w-full object-cover object-top"
                        />
                      </div>
                      <div className="min-w-0">
                        <cite
                          className="block not-italic text-[14px] font-bold text-[#0E1C36]"
                          style={{
                            fontFamily: "var(--font-jakarta), 'Plus Jakarta Sans', sans-serif",
                          }}
                        >
                          {item.author}
                        </cite>
                        <p className="text-[12px] text-[#526582]">
                          {item.role} · {item.sector}
                        </p>
                      </div>
                    </footer>
                  </motion.blockquote>
                ))}
              </div>
            </div>
          </section>

          {/* 7B. JESÚS MARÍA OFFICE & CONTACT BAND */}
          <section id="contacto" className="bg-[#FFFFFF] py-16 sm:py-20 lg:py-24">
            <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 sm:px-8 lg:grid-cols-12 lg:gap-12 lg:px-10">
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.5, ease: EASE_CRISP }}
                className="lg:col-span-6"
              >
                <p
                  className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#14AB9E]"
                  style={{ fontFamily: "var(--font-mono), monospace" }}
                >
                  Oficina · Jesús María, Lima
                </p>
                <h2
                  className="mt-2.5 text-[1.9rem] leading-[1.12] font-extrabold tracking-[-0.025em] text-[#0E1C36] sm:text-4xl"
                  style={{
                    fontFamily: "var(--font-jakarta), 'Plus Jakarta Sans', sans-serif",
                  }}
                >
                  Agenda una evaluación presencial o digital
                </h2>
                <p className="mt-3.5 max-w-lg text-[15px] leading-[1.68] text-[#425470]">
                  Te esperamos en nuestra oficina de Jesús María o coordinamos por
                  videollamada y WhatsApp para revisar tu régimen actual y tus
                  próximos vencimientos SUNAT.
                </p>

                <dl className="mt-7 space-y-4">
                  <div className="flex items-start gap-3.5">
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F4F9FD] text-[#083480]">
                      <MapPin className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <dt
                        className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#2E5AA6]"
                        style={{ fontFamily: "var(--font-mono), monospace" }}
                      >
                        Dirección
                      </dt>
                      <dd className="text-[14.5px] font-semibold text-[#0E1C36]">
                        {STUDIO.address}
                      </dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-3.5">
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F4F9FD] text-[#083480]">
                      <Phone className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <dt
                        className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#2E5AA6]"
                        style={{ fontFamily: "var(--font-mono), monospace" }}
                      >
                        Teléfono / WhatsApp
                      </dt>
                      <dd
                        className="text-[14.5px] font-semibold tabular-nums text-[#0E1C36]"
                        style={{ fontFamily: "var(--font-mono), monospace" }}
                      >
                        <a
                          href={STUDIO.phoneHref}
                          className="transition-colors hover:text-[#14AB9E]"
                        >
                          {STUDIO.phone}
                        </a>
                      </dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-3.5">
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F4F9FD] text-[#083480]">
                      <Mail className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <dt
                        className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#2E5AA6]"
                        style={{ fontFamily: "var(--font-mono), monospace" }}
                      >
                        Correo institucional
                      </dt>
                      <dd className="text-[14.5px] font-semibold text-[#0E1C36]">
                        <a
                          href={STUDIO.emailHref}
                          className="transition-colors hover:text-[#14AB9E]"
                        >
                          {STUDIO.email}
                        </a>
                      </dd>
                    </div>
                  </div>
                </dl>

                <div className="mt-8 flex flex-wrap gap-3">
                  <a
                    href={`${STUDIO.whatsappBase}?text=${encodeURIComponent(
                      "Hola, deseo agendar una consulta con Estudio Contable Jibaja."
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#14AB9E] px-5 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#109186]"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    Escribir por WhatsApp
                  </a>
                  <a
                    href={STUDIO.emailHref}
                    className="inline-flex h-11 items-center gap-2 rounded-xl border border-[#D7E5F2] bg-[#F8FBFE] px-5 text-[13.5px] font-semibold text-[#083480] transition-colors hover:border-[#083480]"
                  >
                    <Mail className="h-4 w-4" aria-hidden="true" />
                    Enviar correo
                  </a>
                </div>
              </motion.div>

              {/* Architectural Local Map Card (Av. Cuba 254 Dpto 402, Jesús María) */}
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.55, delay: 0.08, ease: EASE_CRISP }}
                className="lg:col-span-6"
              >
                <div className="overflow-hidden rounded-2xl border border-[#D7E5F2] bg-[#F4F9FD] shadow-[0_12px_32px_rgba(8,52,128,0.08)]">
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#EAF3FB]">
                    {/* Minimalist architectural street grid SVG of Jesús María / Av. Cuba */}
                    <svg
                      viewBox="0 0 640 400"
                      className="h-full w-full"
                      role="img"
                      aria-label="Plano de referencia de Av. Cuba 254 Dpto 402, Jesús María"
                    >
                      <rect width="640" height="400" fill="#EAF3FB" />

                      {/* City block fills */}
                      <g fill="#FFFFFF" stroke="#D2E2F1" strokeWidth="1.5">
                        <rect x="44" y="34" width="128" height="90" rx="8" />
                        <rect x="196" y="34" width="136" height="90" rx="8" />
                        <rect x="356" y="34" width="132" height="90" rx="8" />
                        <rect x="512" y="34" width="96" height="90" rx="8" />

                        <rect x="44" y="152" width="128" height="94" rx="8" />
                        <rect x="196" y="152" width="136" height="94" rx="8" />
                        <rect x="356" y="152" width="132" height="94" rx="8" />
                        <rect x="512" y="152" width="96" height="94" rx="8" />

                        <rect x="44" y="274" width="128" height="92" rx="8" />
                        <rect x="196" y="274" width="136" height="92" rx="8" />
                        <rect x="356" y="274" width="132" height="92" rx="8" />
                        <rect x="512" y="274" width="96" height="92" rx="8" />
                      </g>

                      {/* Small green park square (Jesús María context) */}
                      <rect
                        x="368"
                        y="286"
                        width="108"
                        height="68"
                        rx="8"
                        fill="#D5EFEA"
                        stroke="#9AD6CC"
                        strokeWidth="1.5"
                      />

                      {/* Highlighted Av. Cuba main corridor */}
                      <line
                        x1="0"
                        y1="138"
                        x2="640"
                        y2="138"
                        stroke="#083480"
                        strokeWidth="18"
                        strokeOpacity="0.12"
                      />
                      <line
                        x1="0"
                        y1="138"
                        x2="640"
                        y2="138"
                        stroke="#083480"
                        strokeWidth="2.5"
                        strokeDasharray="8 6"
                      />

                      {/* Secondary avenues */}
                      <line
                        x1="184"
                        y1="0"
                        x2="184"
                        y2="400"
                        stroke="#C5D8EA"
                        strokeWidth="3"
                      />
                      <line
                        x1="344"
                        y1="0"
                        x2="344"
                        y2="400"
                        stroke="#C5D8EA"
                        strokeWidth="3"
                      />
                      <line
                        x1="500"
                        y1="0"
                        x2="500"
                        y2="400"
                        stroke="#C5D8EA"
                        strokeWidth="3"
                      />

                      {/* Subtle street labels */}
                      <g
                        fill="#4B6688"
                        fontSize="12"
                        fontWeight="600"
                        fontFamily="var(--font-mono), monospace"
                      >
                        <text x="64" y="130">AV. CUBA</text>
                        <text x="415" y="130">AV. CUBA</text>
                        <text x="200" y="24">JR. HUIRACOCHA</text>
                        <text x="380" y="324" fill="#18776F" fontSize="11">JESÚS MARÍA</text>
                        <text x="512" y="24">AV. ARENALES</text>
                      </g>

                      {/* Target pin marker at Av. Cuba 254 */}
                      <circle cx="300" cy="138" r="30" fill="#14AB9E" fillOpacity="0.18" />
                      <circle cx="300" cy="138" r="14" fill="#083480" stroke="#FFFFFF" strokeWidth="4" />
                      <circle cx="300" cy="138" r="4.5" fill="#4DBCB3" />
                    </svg>

                    {/* Crisp floating location card over map */}
                    <div className="absolute right-4 bottom-4 left-4 flex items-center justify-between gap-3 rounded-xl border border-[#D7E5F2] bg-white/95 p-3.5 shadow-md backdrop-blur-sm sm:right-auto sm:min-w-[290px]">
                      <div className="flex items-center gap-3">
                        <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#083480] text-white">
                          <Building2 className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <div>
                          <p
                            className="text-[13.5px] font-bold leading-tight text-[#0E1C36]"
                            style={{
                              fontFamily: "var(--font-jakarta), 'Plus Jakarta Sans', sans-serif",
                            }}
                          >
                            Av. Cuba 254 · Dpto 402
                          </p>
                          <p className="text-[11.5px] text-[#526582]">
                            Jesús María, Lima · Perú
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col justify-between gap-3 border-t border-[#D7E5F2] bg-white px-5 py-4 sm:flex-row sm:items-center">
                    <p className="text-[12.5px] text-[#425470]">
                      Atención presencial previa cita y soporte digital para todo Lima.
                    </p>
                    <a
                      href={STUDIO.mapsHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex shrink-0 items-center gap-1.5 text-[13px] font-bold text-[#083480] transition-colors hover:text-[#14AB9E]"
                    >
                      Abrir en Google Maps
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </motion.div>
            </div>
          </section>
        </main>

        {/* 7C. COBALT FOOTER (pb-28 clearance for floating proposal bar) */}
        <footer className="bg-[#083480] pt-14 pb-28 text-white">
          <div className="mx-auto max-w-6xl px-5 sm:px-8 lg:px-10">
            <div className="grid grid-cols-1 gap-10 border-b border-white/15 pb-12 md:grid-cols-12">
              <div className="md:col-span-5">
                <Image
                  src={STUDIO.logo}
                  alt="Estudio Contable Jibaja"
                  width={1280}
                  height={487}
                  className="h-10 w-auto object-contain"
                />
                <p className="mt-4 max-w-sm text-[13.5px] leading-[1.68] text-[#C8DAF0]">
                  Contabilidad clara, decisiones y negocio seguro. Outsourcing
                  contable, declaraciones SUNAT, planillas y asesoría tributaria
                  con planes fijos para MYPEs en Jesús María y Lima.
                </p>
              </div>

              <div className="md:col-span-3">
                <h3
                  className="text-[11px] font-semibold tracking-[0.12em] uppercase text-[#4DBCB3]"
                  style={{ fontFamily: "var(--font-mono), monospace" }}
                >
                  Secciones
                </h3>
                <ul className="mt-4 space-y-2.5 text-[13.5px] text-[#DCE9F8]">
                  <li>
                    <a href="#inicio" className="transition-colors hover:text-[#4DBCB3]">
                      Inicio
                    </a>
                  </li>
                  {NAV_LINKS.map((link) => (
                    <li key={link.href}>
                      <a
                        href={link.href}
                        className="transition-colors hover:text-[#4DBCB3]"
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="md:col-span-4">
                <h3
                  className="text-[11px] font-semibold tracking-[0.12em] uppercase text-[#4DBCB3]"
                  style={{ fontFamily: "var(--font-mono), monospace" }}
                >
                  Contacto directo
                </h3>
                <ul className="mt-4 space-y-2.5 text-[13.5px] text-[#DCE9F8]">
                  <li className="flex items-start gap-2.5">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#4DBCB3]" aria-hidden="true" />
                    <span>{STUDIO.addressShort}</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Phone className="h-4 w-4 shrink-0 text-[#4DBCB3]" aria-hidden="true" />
                    <a
                      href={STUDIO.phoneHref}
                      className="tabular-nums transition-colors hover:text-[#4DBCB3]"
                      style={{ fontFamily: "var(--font-mono), monospace" }}
                    >
                      {STUDIO.phone}
                    </a>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Mail className="h-4 w-4 shrink-0 text-[#4DBCB3]" aria-hidden="true" />
                    <a
                      href={STUDIO.emailHref}
                      className="transition-colors hover:text-[#4DBCB3]"
                    >
                      {STUDIO.email}
                    </a>
                  </li>
                </ul>
              </div>
            </div>

            <div className="mt-6 flex flex-col items-start justify-between gap-2 text-[12px] text-[#A9C2E3] sm:flex-row sm:items-center">
              <p>© 2026 {STUDIO.name}. Todos los derechos reservados.</p>
              <p style={{ fontFamily: "var(--font-mono), monospace" }}>
                Jesús María · Lima, Perú
              </p>
            </div>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}
