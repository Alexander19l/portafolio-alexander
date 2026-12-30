"use client";

import { useState, useMemo, useEffect, type FormEvent } from "react";
import Image from "next/image";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  ArrowDownRight,
  ArrowUpRight,
  Building2,
  Check,
  Copy,
  FileCheck2,
  Mail,
  MapPin,
  Menu,
  Phone,
  RotateCcw,
  Users,
  X,
} from "lucide-react";

type ClientProfile = "persona" | "empresa";
type TaxRegime = "NRUS" | "RER" | "MYPE" | "GENERAL";
type InvoiceBracket = "1-30" | "31-100" | "101-300" | "300+";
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
  name: string;
  description: string;
  tags: string[];
  idealClient: string;
  oneOffNote?: string;
  preset: {
    profile: ClientProfile;
    regime: TaxRegime;
    headcount: number;
    invoices: InvoiceBracket;
  };
}

interface RegimeOption {
  id: TaxRegime;
  shortLabel: string;
  fullLabel: string;
  summary: string;
  baseMin: number;
  baseMax: number;
  pdtCheckpoint: string;
  booksCheckpoint: string;
}

interface InvoiceOption {
  id: InvoiceBracket;
  label: string;
  detail: string;
  addMin: number;
  addMax: number;
}

interface BriefSubmission {
  code: "JIB-JM-208";
  contactName: string;
  contactChannel: string;
  note: string;
  profileLabel: string;
  regimeLabel: string;
  headcount: number;
  invoicesLabel: string;
  focusServiceName: string | null;
  bundle: string[];
  checkpoints: {
    pdt: string;
    books: string;
    plame: string;
  };
  rangeLabel: string;
  oneOffNote: string | null;
}

const EASE_EDITORIAL = [0.22, 1, 0.36, 1] as const;

const STUDIO_INFO = {
  name: "Estudio Contable Jibaja",
  shortName: "Jibaja",
  address: "Av. Cuba 254 Dpto 402, Jesús María, Lima",
  addressShort: "Av. Cuba 254 Dpto 402, Jesús María",
  phone: "+51 982 114 468",
  phoneHref: "tel:+51982114468",
  email: "info@estudiojibaja.com",
  emailHref: "mailto:info@estudiojibaja.com",
  website: "https://estudiojibaja.com",
  websiteLabel: "estudiojibaja.com",
  heroImage: "/images/propuestas/estudio-jibaja.webp",
  proposalCode: "JIB-JM-208" as const,
};

const NAV_LINKS = [
  { href: "#servicios", label: "Servicios" },
  { href: "#orientador", label: "Orientador" },
  { href: "#contacto", label: "Contacto" },
] as const;

const SERVICES: ServiceItem[] = [
  {
    id: "outsourcing",
    index: "01",
    name: "Outsourcing contable",
    description:
      "Registro ordenado de compras, ventas, cajas y bancos con cierre mensual y lectura clara de estados financieros para la toma de decisiones.",
    tags: ["Cierre mensual", "Estados financieros", "Conciliación"],
    idealClient: "PYMEs, MYPEs y empresas en operación continua",
    preset: {
      profile: "empresa",
      regime: "MYPE",
      headcount: 4,
      invoices: "31-100",
    },
  },
  {
    id: "tributaria",
    index: "02",
    name: "Asesoría tributaria y declaraciones",
    description:
      "Determinación mensual y anual de tributos, presentación oportuna ante SUNAT y acompañamiento preventivo frente a requerimientos y fiscalizaciones.",
    tags: ["PDT / Declara Fácil", "IGV y Renta", "Prevención SUNAT"],
    idealClient: "Empresas afectas a declaraciones periódicas",
    preset: {
      profile: "empresa",
      regime: "RER",
      headcount: 0,
      invoices: "31-100",
    },
  },
  {
    id: "planillas",
    index: "03",
    name: "Gestión laboral y planillas",
    description:
      "Administración mensual de planilla electrónica, altas y bajas en T-Registro, cálculo de beneficios sociales, gratificaciones, CTS y liquidaciones.",
    tags: ["PLAME", "T-Registro", "Beneficios sociales"],
    idealClient: "Empleadores con personal dependiente o por incorporar",
    preset: {
      profile: "empresa",
      regime: "MYPE",
      headcount: 10,
      invoices: "31-100",
    },
  },
  {
    id: "constitucion",
    index: "04",
    name: "Constitución y formalización de empresas",
    description:
      "Estructuración inicial del negocio, acompañamiento en minuta y RUC, elección del régimen tributario adecuado y puesta en marcha administrativa.",
    tags: ["Minuta y RUC", "Elección de régimen", "Inicio operativo"],
    idealClient: "Emprendedores, socios y nuevos proyectos en Lima",
    oneOffNote:
      "La constitución y formalización se cotiza como trámite puntual independiente del abono mensual contable.",
    preset: {
      profile: "empresa",
      regime: "RER",
      headcount: 0,
      invoices: "1-30",
    },
  },
  {
    id: "reconstruccion",
    index: "05",
    name: "Reconstrucción contable",
    description:
      "Ordenamiento y recuperación de periodos atrasados, revisión de inconsistencias en libros y conciliación de saldos para regularizar la situación fiscal.",
    tags: ["Periodos previos", "Regularización", "Cruce documental"],
    idealClient: "Empresas con atrasos, cambios de contador o saldos sin conciliar",
    oneOffNote:
      "La reconstrucción contable se presupuesta por separado según el número de periodos y estado de la documentación.",
    preset: {
      profile: "empresa",
      regime: "MYPE",
      headcount: 3,
      invoices: "101-300",
    },
  },
  {
    id: "personas",
    index: "06",
    name: "Asesoría a personas naturales",
    description:
      "Soporte tributario para profesionales independientes, arrendadores y rentas de trabajo, incluyendo seguimiento de comprobantes y declaración anual.",
    tags: ["Rentas de persona", "Recibos por honorarios", "Anual SUNAT"],
    idealClient: "Profesionales independientes, consultores y arrendadores",
    preset: {
      profile: "persona",
      regime: "NRUS",
      headcount: 0,
      invoices: "1-30",
    },
  },
  {
    id: "auditoria",
    index: "07",
    name: "Auditoría interna",
    description:
      "Evaluación independiente de controles, procesos administrativos y exposición tributaria para fortalecer el respaldo interno antes de crecer.",
    tags: ["Control interno", "Matriz de riesgos", "Revisión de procesos"],
    idealClient: "Empresas consolidadas o en expansión con mayor volumen operativo",
    oneOffNote:
      "El alcance de auditoría interna se define mediante propuesta específica tras una reunión de diagnóstico.",
    preset: {
      profile: "empresa",
      regime: "GENERAL",
      headcount: 16,
      invoices: "101-300",
    },
  },
];

const REGIMES: RegimeOption[] = [
  {
    id: "NRUS",
    shortLabel: "NRUS",
    fullLabel: "Nuevo RUS",
    summary: "Cuota mensual fija para pequeños negocios con consumidor final.",
    baseMin: 120,
    baseMax: 180,
    pdtCheckpoint:
      "Pago mensual de cuota única según categoría de ingresos/compras (sin IGV ni renta anual).",
    booksCheckpoint:
      "Sin obligación de libros contables; archivo ordenado de comprobantes de compra y boletas emitidas.",
  },
  {
    id: "RER",
    shortLabel: "RER",
    fullLabel: "Régimen Especial",
    summary: "Emisión de facturas y boletas con declaraciones mensuales definitivas.",
    baseMin: 280,
    baseMax: 390,
    pdtCheckpoint:
      "Declaración mensual PDT 621 / Declara Fácil (IGV y pago definitivo de Renta mensual).",
    booksCheckpoint:
      "Registro de Compras y Registro de Ventas e Ingresos llevados en formato electrónico (SIRE / PLE).",
  },
  {
    id: "MYPE",
    shortLabel: "MYPE Tributario",
    fullLabel: "MYPE Tributario",
    summary: "Esquema flexible para empresas en crecimiento con escala progresiva.",
    baseMin: 420,
    baseMax: 580,
    pdtCheckpoint:
      "PDT 621 mensual (IGV y pagos a cuenta de Renta) más Declaración Jurada Anual de Renta.",
    booksCheckpoint:
      "Libros electrónicos obligatorios según nivel de ingresos anuales (Registro de Compras, Ventas y Diario Simplificado o completo).",
  },
  {
    id: "GENERAL",
    shortLabel: "Régimen General",
    fullLabel: "Régimen General",
    summary: "Cobertura integral sin tope de actividad ni límite de ingresos.",
    baseMin: 720,
    baseMax: 980,
    pdtCheckpoint:
      "PDT 621 mensual, cálculo de coeficiente de Renta, Declaración Jurada Anual y control de adiciones/deducciones.",
    booksCheckpoint:
      "Contabilidad completa en libros electrónicos (Inventarios y Balances, Diario, Mayor, Compras y Ventas).",
  },
];

const INVOICE_BRACKETS: InvoiceOption[] = [
  {
    id: "1-30",
    label: "1–30",
    detail: "Hasta 30 / mes",
    addMin: 0,
    addMax: 0,
  },
  {
    id: "31-100",
    label: "31–100",
    detail: "31 a 100 / mes",
    addMin: 90,
    addMax: 140,
  },
  {
    id: "101-300",
    label: "101–300",
    detail: "101 a 300 / mes",
    addMin: 220,
    addMax: 320,
  },
  {
    id: "300+",
    label: "300+",
    detail: "Más de 300 / mes",
    addMin: 420,
    addMax: 600,
  },
];

const COMMITMENT_PILLARS = [
  {
    index: "01",
    title: "Criterio documental",
    detail:
      "Revisiones ordenadas por periodo, archivo verificable de comprobantes y alertas claras antes de cada vencimiento mensual ante SUNAT.",
  },
  {
    index: "02",
    title: "Atención directa en Jesús María",
    detail:
      "Coordinación presencial en Av. Cuba 254 o mediante canales digitales con interlocutores que conocen el movimiento real de su operación.",
  },
  {
    index: "03",
    title: "Alcance transparente",
    detail:
      "Honorarios planteados en función del régimen tributario, volumen de comprobantes y carga de planilla, diferenciando servicios mensuales de encargos puntuales.",
  },
] as const;

function formatPEN(amount: number): string {
  const rounded = Math.round(amount / 10) * 10;
  return `S/ ${String(rounded).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`;
}

function calcPayrollFee(headcount: number): { min: number; max: number } {
  if (headcount <= 0) return { min: 0, max: 0 };
  if (headcount <= 5) {
    return { min: headcount * 35, max: headcount * 50 };
  }
  if (headcount <= 15) {
    return {
      min: 175 + (headcount - 5) * 28,
      max: 250 + (headcount - 5) * 40,
    };
  }
  return {
    min: 455 + (headcount - 15) * 22,
    max: 650 + (headcount - 15) * 32,
  };
}

function getServiceById(id: ServiceId | null): ServiceItem | null {
  if (!id) return null;
  return SERVICES.find((s) => s.id === id) ?? null;
}

export function EstudioJibajaProposal() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [profile, setProfile] = useState<ClientProfile>("empresa");
  const [regime, setRegime] = useState<TaxRegime>("MYPE");
  const [headcount, setHeadcount] = useState<number>(6);
  const [invoices, setInvoices] = useState<InvoiceBracket>("31-100");
  const [focusServiceId, setFocusServiceId] = useState<ServiceId | null>(null);

  const [contactName, setContactName] = useState("");
  const [contactChannel, setContactChannel] = useState("");
  const [note, setNote] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [submission, setSubmission] = useState<BriefSubmission | null>(null);
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [copyFallbackNotice, setCopyFallbackNotice] = useState(false);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileMenuOpen]);

  const activeRegime = useMemo(
    () => REGIMES.find((item) => item.id === regime) ?? REGIMES[2],
    [regime]
  );

  const activeInvoices = useMemo(
    () =>
      INVOICE_BRACKETS.find((item) => item.id === invoices) ??
      INVOICE_BRACKETS[1],
    [invoices]
  );

  const focusService = useMemo(
    () => getServiceById(focusServiceId),
    [focusServiceId]
  );

  const recommendation = useMemo(() => {
    const profileAdjustmentMin = profile === "persona" && regime === "NRUS" ? -20 : 0;
    const profileAdjustmentMax = profile === "persona" && regime === "NRUS" ? -20 : 0;
    const payrollFee = calcPayrollFee(headcount);

    const minTotal =
      activeRegime.baseMin +
      profileAdjustmentMin +
      activeInvoices.addMin +
      payrollFee.min;
    const maxTotal =
      activeRegime.baseMax +
      profileAdjustmentMax +
      activeInvoices.addMax +
      payrollFee.max;

    const bundle: string[] = [];

    if (profile === "persona") {
      bundle.push("Asesoría a personas naturales");
    }

    if (regime === "NRUS") {
      bundle.push("Asesoría tributaria y declaraciones");
      if (profile === "empresa") {
        bundle.push("Outsourcing contable");
      }
    } else {
      bundle.push("Outsourcing contable");
      bundle.push("Asesoría tributaria y declaraciones");
    }

    if (headcount > 0) {
      bundle.push("Gestión laboral y planillas");
    }

    if (
      focusService &&
      !bundle.includes(focusService.name)
    ) {
      bundle.push(focusService.name);
    } else if (
      !focusService &&
      profile === "empresa" &&
      regime === "GENERAL" &&
      (invoices === "101-300" || invoices === "300+")
    ) {
      bundle.push("Auditoría interna");
    }

    const plameCheckpoint =
      headcount === 0
        ? "Sin planilla dependiente registrada (0 colaboradores). Se activa T-Registro y PLAME al incorporar personal en planilla o registrar recibos por honorarios de terceros."
        : `Planilla electrónica PLAME para ${headcount} ${
            headcount === 1 ? "colaborador" : "colaboradores"
          }: alta en T-Registro, boletas mensuales, aportes (EsSalud / ONP / AFP) y seguimiento de beneficios sociales.`;

    let advisoryNote: string | null = null;
    if (regime === "NRUS" && headcount > 0) {
      advisoryNote =
        "Con colaboradores en planilla, conviene evaluar en consulta si el negocio requiere migrar a RER o MYPE Tributario.";
    } else if (regime === "NRUS" && (invoices === "101-300" || invoices === "300+")) {
      advisoryNote =
        "Un volumen alto de comprobantes suele exceder la operativa típica de NRUS; se recomienda validar topes con el estudio.";
    } else if (profile === "persona" && (regime === "MYPE" || regime === "GENERAL")) {
      advisoryNote =
        "Aplicable a personas naturales con negocio (rentas de tercera categoría) además de sus rentas personales.";
    }

    return {
      bundle,
      checkpoints: {
        pdt: activeRegime.pdtCheckpoint,
        books: activeRegime.booksCheckpoint,
        plame: plameCheckpoint,
      },
      rangeLabel: `${formatPEN(minTotal)} – ${formatPEN(maxTotal)}`,
      advisoryNote,
      oneOffNote: focusService?.oneOffNote ?? null,
    };
  }, [activeInvoices, activeRegime, focusService, headcount, invoices, profile, regime]);

  function handleLoadService(service: ServiceItem) {
    setProfile(service.preset.profile);
    setRegime(service.preset.regime);
    setHeadcount(service.preset.headcount);
    setInvoices(service.preset.invoices);
    setFocusServiceId(service.id);
    setSubmission(null);
    setFormError(null);
    setCopiedSummary(false);

    const target = document.getElementById("orientador");
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function handleSubmitBrief(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedName = contactName.trim();
    const trimmedChannel = contactChannel.trim();

    if (trimmedName.length < 2) {
      setFormError("Ingrese su nombre o la razón social para generar el resumen.");
      return;
    }
    if (trimmedChannel.length < 5) {
      setFormError("Indique un correo electrónico o número de teléfono de contacto.");
      return;
    }

    setFormError(null);
    setCopiedSummary(false);
    setCopyFallbackNotice(false);
    setSubmission({
      code: STUDIO_INFO.proposalCode,
      contactName: trimmedName,
      contactChannel: trimmedChannel,
      note: note.trim(),
      profileLabel: profile === "empresa" ? "Empresa" : "Persona natural",
      regimeLabel: activeRegime.fullLabel,
      headcount,
      invoicesLabel: activeInvoices.detail,
      focusServiceName: focusService ? focusService.name : null,
      bundle: recommendation.bundle,
      checkpoints: recommendation.checkpoints,
      rangeLabel: recommendation.rangeLabel,
      oneOffNote: recommendation.oneOffNote,
    });
  }

  function buildPlainSummary(data: BriefSubmission): string {
    const lines = [
      `RESUMEN DE ORIENTACIÓN — ${STUDIO_INFO.name}`,
      `Código de referencia: ${data.code}`,
      `----------------------------------------`,
      `Contacto: ${data.contactName} (${data.contactChannel})`,
      `Perfil: ${data.profileLabel}`,
      `Régimen tributario: ${data.regimeLabel}`,
      `Colaboradores en planilla: ${data.headcount}`,
      `Comprobantes mensuales: ${data.invoicesLabel}`,
      data.focusServiceName ? `Servicio priorizado: ${data.focusServiceName}` : null,
      `Paquete sugerido: ${data.bundle.join(" · ")}`,
      `Honorario mensual referencial: ${data.rangeLabel} / mes (estrictamente referencial)`,
      data.oneOffNote ? `Alcance puntual: ${data.oneOffNote}` : null,
      `Declaraciones: ${data.checkpoints.pdt}`,
      `Libros electrónicos: ${data.checkpoints.books}`,
      `Planilla PLAME: ${data.checkpoints.plame}`,
      data.note ? `Nota adicional: ${data.note}` : null,
      `----------------------------------------`,
      `Oficina: ${STUDIO_INFO.address}`,
      `Contacto estudio: ${STUDIO_INFO.email} | ${STUDIO_INFO.phone}`,
    ];
    return lines.filter((line): line is string => line !== null).join("\n");
  }

  function handleCopySummary() {
    if (!submission) return;
    const text = buildPlainSummary(submission);
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      navigator.clipboard
        .writeText(text)
        .then(() => {
          setCopiedSummary(true);
          setCopyFallbackNotice(false);
          window.setTimeout(() => setCopiedSummary(false), 2400);
        })
        .catch(() => {
          setCopyFallbackNotice(true);
        });
    } else {
      setCopyFallbackNotice(true);
    }
  }

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="min-h-screen w-full overflow-x-clip bg-[#F6F3EC] text-[#1A1B1A] selection:bg-[#2F4538] selection:text-[#F6F3EC]"
        style={{ fontFamily: "var(--font-dm-sans), sans-serif" }}
      >
        {/* Sticky Refined Navbar */}
        <header className="sticky top-0 z-50 border-b border-[#1A1B1A]/12 bg-[#F6F3EC]/92 backdrop-blur-md">
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:h-[72px] sm:px-8 lg:px-10">
            <a
              href="#inicio"
              className="group flex items-baseline gap-2.5 text-[#1A1B1A] focus:outline-none focus-visible:ring-1 focus-visible:ring-[#2F4538]"
              onClick={() => setMobileMenuOpen(false)}
            >
              <span
                className="text-[1.65rem] leading-none font-medium tracking-[-0.02em] sm:text-[1.85rem]"
                style={{ fontFamily: "var(--font-cormorant), Georgia, serif" }}
              >
                {STUDIO_INFO.shortName}
              </span>
              <span
                aria-hidden="true"
                className="inline-block h-1.5 w-1.5 rounded-full bg-[#9E7C47]"
              />
              <span
                className="hidden text-[10px] tracking-[0.2em] uppercase text-[#1A1B1A]/60 sm:inline"
                style={{ fontFamily: "var(--font-mono), monospace" }}
              >
                Jesús María
              </span>
            </a>

            <nav
              aria-label="Navegación principal"
              className="hidden items-center gap-7 md:flex lg:gap-9"
            >
              {NAV_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="text-[12px] font-medium tracking-[0.12em] uppercase text-[#1A1B1A]/75 transition-colors hover:text-[#2F4538]"
                >
                  {item.label}
                </a>
              ))}
              <a
                href="#orientador"
                className="inline-flex items-center gap-2 border border-[#2F4538] bg-[#2F4538] px-4 py-2 text-[11px] font-medium tracking-[0.14em] uppercase text-[#F6F3EC] transition-colors hover:bg-[#1A1B1A] hover:border-[#1A1B1A]"
              >
                Evaluar régimen
                <ArrowDownRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </nav>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((open) => !open)}
              className="inline-flex h-10 w-10 items-center justify-center border border-[#1A1B1A]/20 text-[#1A1B1A] transition-colors hover:bg-[#1A1B1A] hover:text-[#F6F3EC] md:hidden"
              aria-expanded={mobileMenuOpen}
              aria-controls="jibaja-mobile-drawer"
              aria-label={mobileMenuOpen ? "Cerrar menú" : "Abrir menú"}
            >
              {mobileMenuOpen ? (
                <X className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Menu className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>

          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.div
                id="jibaja-mobile-drawer"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.24, ease: EASE_EDITORIAL }}
                className="overflow-hidden border-t border-[#1A1B1A]/12 bg-[#F6F3EC] md:hidden"
              >
                <div className="px-5 py-5">
                  <nav aria-label="Menú móvil" className="flex flex-col">
                    {NAV_LINKS.map((item, idx) => (
                      <a
                        key={item.href}
                        href={item.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex items-center justify-between border-b border-[#1A1B1A]/12 py-3.5 text-sm font-medium tracking-[0.1em] uppercase text-[#1A1B1A]"
                      >
                        <span>{item.label}</span>
                        <span
                          className="text-[11px] text-[#7A5E31]"
                          style={{ fontFamily: "var(--font-mono), monospace" }}
                        >
                          0{idx + 1}
                        </span>
                      </a>
                    ))}
                  </nav>

                  <div className="mt-5 space-y-2 border-t border-[#1A1B1A]/12 pt-4 text-xs text-[#1A1B1A]/75">
                    <p
                      className="text-[10px] tracking-[0.16em] uppercase text-[#2F4538]"
                      style={{ fontFamily: "var(--font-mono), monospace" }}
                    >
                      {STUDIO_INFO.name}
                    </p>
                    <p>{STUDIO_INFO.addressShort}</p>
                    <div className="flex flex-wrap gap-x-5 gap-y-1 pt-1">
                      <a
                        href={STUDIO_INFO.phoneHref}
                        className="underline decoration-[#9E7C47] underline-offset-4"
                      >
                        {STUDIO_INFO.phone}
                      </a>
                      <a
                        href={STUDIO_INFO.emailHref}
                        className="underline decoration-[#9E7C47] underline-offset-4"
                      >
                        {STUDIO_INFO.email}
                      </a>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </header>

        <main>
          {/* Calm Editorial Hero */}
          <section
            id="inicio"
            className="border-b border-[#1A1B1A]/12 px-5 pt-10 pb-14 sm:px-8 sm:pt-14 sm:pb-20 lg:px-10 lg:pt-16 lg:pb-24"
          >
            <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-12 lg:gap-12">
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, ease: EASE_EDITORIAL }}
                className="min-w-0 lg:col-span-6"
              >
                <div className="flex items-center gap-3">
                  <span aria-hidden="true" className="h-px w-8 bg-[#9E7C47]" />
                  <p
                    className="text-[10px] font-medium tracking-[0.2em] uppercase text-[#2F4538] sm:text-[11px]"
                    style={{ fontFamily: "var(--font-mono), monospace" }}
                  >
                    Estudio Contable Jibaja · Jesús María
                  </p>
                </div>

                <h1
                  className="mt-6 text-[2.45rem] leading-[1.04] font-medium tracking-[-0.02em] text-[#1A1B1A] sm:text-5xl lg:text-[3.85rem]"
                  style={{ fontFamily: "var(--font-cormorant), Georgia, serif" }}
                >
                  Orden tributario y rigor contable en Jesús María
                </h1>

                <p className="mt-6 max-w-xl text-[15px] leading-[1.72] text-[#1A1B1A]/78 sm:text-base">
                  Acompañamos a empresas y personas naturales en contabilidad
                  mensual, declaraciones ante SUNAT, gestión de planillas,
                  formalización, reconstrucción contable y auditoría interna con
                  criterio documental y trato directo.
                </p>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
                  <a
                    href="#orientador"
                    className="inline-flex min-h-[46px] items-center justify-center gap-2.5 bg-[#2F4538] px-6 py-3 text-[12px] font-medium tracking-[0.14em] uppercase text-[#F6F3EC] transition-colors hover:bg-[#1A1B1A]"
                  >
                    Abrir orientador tributario
                    <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                  <a
                    href="#servicios"
                    className="inline-flex min-h-[46px] items-center justify-center gap-2 border border-[#1A1B1A]/25 px-6 py-3 text-[12px] font-medium tracking-[0.14em] uppercase text-[#1A1B1A] transition-colors hover:border-[#2F4538] hover:text-[#2F4538]"
                  >
                    Ver los 7 servicios
                  </a>
                </div>

                <dl className="mt-10 grid grid-cols-1 gap-4 border-t border-[#1A1B1A]/15 pt-6 sm:grid-cols-3 sm:gap-6">
                  <div>
                    <dt
                      className="text-[10px] tracking-[0.18em] uppercase text-[#1A1B1A]/55"
                      style={{ fontFamily: "var(--font-mono), monospace" }}
                    >
                      Oficina
                    </dt>
                    <dd className="mt-1 text-[13px] font-medium text-[#1A1B1A]">
                      Av. Cuba 254 Dpto 402
                    </dd>
                  </div>
                  <div>
                    <dt
                      className="text-[10px] tracking-[0.18em] uppercase text-[#1A1B1A]/55"
                      style={{ fontFamily: "var(--font-mono), monospace" }}
                    >
                      Teléfono
                    </dt>
                    <dd
                      className="mt-1 text-[13px] font-medium tabular-nums text-[#1A1B1A]"
                      style={{ fontFamily: "var(--font-mono), monospace" }}
                    >
                      {STUDIO_INFO.phone}
                    </dd>
                  </div>
                  <div>
                    <dt
                      className="text-[10px] tracking-[0.18em] uppercase text-[#1A1B1A]/55"
                      style={{ fontFamily: "var(--font-mono), monospace" }}
                    >
                      Atención
                    </dt>
                    <dd className="mt-1 text-[13px] font-medium text-[#1A1B1A]">
                      Empresas y personas
                    </dd>
                  </div>
                </dl>
              </motion.div>

              <motion.figure
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.72, delay: 0.1, ease: EASE_EDITORIAL }}
                className="min-w-0 lg:col-span-6"
              >
                <div className="relative overflow-hidden border border-[#1A1B1A]/15 bg-[#E9E3D5] p-2 sm:p-2.5">
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#DDD5C4]">
                    <Image
                      src={STUDIO_INFO.heroImage}
                      alt="Escritorio editorial de Estudio Contable Jibaja con libros contables, lámpara de latón y equipo de trabajo"
                      fill
                      priority
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      className="object-cover object-center"
                    />
                  </div>
                </div>
                <figcaption className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[10px] tracking-[0.16em] uppercase text-[#1A1B1A]/60">
                  <span style={{ fontFamily: "var(--font-mono), monospace" }}>
                    FIG. 01 — Revisión contable y control fiscal
                  </span>
                  <span
                    className="text-[#2F4538]"
                    style={{ fontFamily: "var(--font-mono), monospace" }}
                  >
                    Jesús María · Lima
                  </span>
                </figcaption>
              </motion.figure>
            </div>
          </section>

          {/* Services Ledger */}
          <section
            id="servicios"
            className="scroll-mt-24 border-b border-[#1A1B1A]/12 px-5 py-16 sm:px-8 sm:py-20 lg:px-10 lg:py-24"
          >
            <div className="mx-auto max-w-6xl">
              <div className="grid gap-6 border-b border-[#1A1B1A] pb-8 lg:grid-cols-12 lg:items-end">
                <div className="lg:col-span-7">
                  <p
                    className="text-[11px] font-medium tracking-[0.2em] uppercase text-[#2F4538]"
                    style={{ fontFamily: "var(--font-mono), monospace" }}
                  >
                    01 / Índice de servicios
                  </p>
                  <h2
                    className="mt-3 text-[2.1rem] leading-[1.08] font-medium tracking-[-0.02em] text-[#1A1B1A] sm:text-5xl"
                    style={{ fontFamily: "var(--font-cormorant), Georgia, serif" }}
                  >
                    Siete líneas de práctica contable y tributaria
                  </h2>
                </div>
                <p className="max-w-md text-[14px] leading-[1.68] text-[#1A1B1A]/75 lg:col-span-5 lg:justify-self-end">
                  Cada línea puede cargarse directamente en el orientador inferior
                  para revisar obligaciones clave y un rango mensual referencial.
                </p>
              </div>

              <ol className="divide-y divide-[#1A1B1A]/15 border-b border-[#1A1B1A]/15">
                {SERVICES.map((service) => {
                  const isActive = focusServiceId === service.id;
                  return (
                    <li
                      key={service.id}
                      className={`group transition-colors ${
                        isActive ? "bg-[#EDE8DC]/65" : "hover:bg-[#EDE8DC]/35"
                      }`}
                    >
                      <div className="grid gap-5 py-7 sm:px-3 lg:grid-cols-12 lg:items-start lg:gap-6 lg:py-8">
                        <div className="flex items-baseline gap-4 lg:col-span-4">
                          <span
                            className="shrink-0 text-[12px] font-medium tabular-nums text-[#7A5E31]"
                            style={{ fontFamily: "var(--font-mono), monospace" }}
                          >
                            {service.index}
                          </span>
                          <div className="min-w-0">
                            <h3
                              className="text-[1.55rem] leading-[1.15] font-medium text-[#1A1B1A] sm:text-[1.75rem]"
                              style={{
                                fontFamily: "var(--font-cormorant), Georgia, serif",
                              }}
                            >
                              {service.name}
                            </h3>
                            <div className="mt-2.5 flex flex-wrap gap-1.5">
                              {service.tags.map((tag) => (
                                <span
                                  key={tag}
                                  className="border border-[#1A1B1A]/15 bg-[#F6F3EC] px-2 py-0.5 text-[10px] tracking-[0.08em] uppercase text-[#2F4538]"
                                  style={{
                                    fontFamily: "var(--font-mono), monospace",
                                  }}
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>

                        <div className="min-w-0 lg:col-span-5">
                          <p className="text-[14px] leading-[1.68] text-[#1A1B1A]/80">
                            {service.description}
                          </p>
                          <p className="mt-2.5 text-[12px] text-[#1A1B1A]/62">
                            <span
                              className="mr-2 text-[10px] font-medium tracking-[0.14em] uppercase text-[#2F4538]"
                              style={{ fontFamily: "var(--font-mono), monospace" }}
                            >
                              Perfil ideal:
                            </span>
                            {service.idealClient}
                          </p>
                        </div>

                        <div className="flex items-center lg:col-span-3 lg:justify-end">
                          <button
                            type="button"
                            onClick={() => handleLoadService(service)}
                            className={`inline-flex min-h-[42px] w-full items-center justify-center gap-2 border px-4 py-2 text-[11px] font-medium tracking-[0.12em] uppercase transition-colors sm:w-auto ${
                              isActive
                                ? "border-[#2F4538] bg-[#2F4538] text-[#F6F3EC]"
                                : "border-[#1A1B1A]/25 text-[#1A1B1A] hover:border-[#2F4538] hover:bg-[#2F4538] hover:text-[#F6F3EC]"
                            }`}
                          >
                            {isActive ? (
                              <>
                                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                                Cargado en orientador
                              </>
                            ) : (
                              <>
                                Cargar en orientador
                                <ArrowDownRight
                                  className="h-3.5 w-3.5"
                                  aria-hidden="true"
                                />
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>
          </section>

          {/* Interactive Tax Regime & Scope Orientador */}
          <section
            id="orientador"
            className="scroll-mt-24 border-b border-[#1A1B1A]/12 bg-[#EFECE3] px-5 py-16 sm:px-8 sm:py-20 lg:px-10 lg:py-24"
          >
            <div className="mx-auto max-w-6xl">
              <div className="grid gap-6 pb-10 lg:grid-cols-12 lg:items-end">
                <div className="lg:col-span-7">
                  <p
                    className="text-[11px] font-medium tracking-[0.2em] uppercase text-[#2F4538]"
                    style={{ fontFamily: "var(--font-mono), monospace" }}
                  >
                    02 / Herramienta orientativa
                  </p>
                  <h2
                    className="mt-3 text-[2.1rem] leading-[1.08] font-medium tracking-[-0.02em] text-[#1A1B1A] sm:text-5xl"
                    style={{ fontFamily: "var(--font-cormorant), Georgia, serif" }}
                  >
                    Orientador de régimen y alcance contable
                  </h2>
                </div>
                <p className="max-w-md text-[14px] leading-[1.68] text-[#1A1B1A]/75 lg:col-span-5 lg:justify-self-end">
                  Seleccione el perfil, régimen tributario, tamaño de planilla y
                  volumen mensual de comprobantes para obtener una referencia
                  inmediata.
                </p>
              </div>

              <div className="grid items-start gap-8 lg:grid-cols-12 lg:gap-10">
                {/* Controls Column */}
                <div className="min-w-0 space-y-8 border border-[#1A1B1A]/15 bg-[#F6F3EC] p-5 sm:p-7 lg:col-span-6">
                  {focusService && (
                    <div className="flex flex-wrap items-center justify-between gap-3 border border-[#9E7C47]/60 bg-[#EDE8DC]/80 px-4 py-3">
                      <div className="min-w-0">
                        <p
                          className="text-[10px] tracking-[0.16em] uppercase text-[#2F4538]"
                          style={{ fontFamily: "var(--font-mono), monospace" }}
                        >
                          Servicio cargado desde el índice
                        </p>
                        <p className="mt-0.5 text-[13px] font-medium text-[#1A1B1A]">
                          {focusService.name}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setFocusServiceId(null)}
                        className="inline-flex items-center gap-1 border border-[#1A1B1A]/20 px-2.5 py-1 text-[10px] font-medium tracking-[0.12em] uppercase text-[#1A1B1A]/75 transition-colors hover:bg-[#1A1B1A] hover:text-[#F6F3EC]"
                      >
                        Quitar
                        <X className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </div>
                  )}

                  {/* Step 1: Client Profile */}
                  <fieldset className="space-y-3">
                    <legend
                      className="flex items-center gap-2 text-[11px] font-medium tracking-[0.16em] uppercase text-[#2F4538]"
                      style={{ fontFamily: "var(--font-mono), monospace" }}
                    >
                      <span>A.</span>
                      <span>Perfil del cliente</span>
                    </legend>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {(
                        [
                          {
                            id: "persona",
                            label: "Persona natural",
                            hint: "Independiente, rentas o negocio unipersonal",
                            Icon: Users,
                          },
                          {
                            id: "empresa",
                            label: "Empresa",
                            hint: "SAC, SRL, EIRL o negocio constituido",
                            Icon: Building2,
                          },
                        ] as const
                      ).map((opt) => {
                        const selected = profile === opt.id;
                        const Icon = opt.Icon;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            aria-pressed={selected}
                            onClick={() => {
                              setProfile(opt.id);
                              setSubmission(null);
                            }}
                            className={`flex items-start gap-3 border p-4 text-left transition-colors ${
                              selected
                                ? "border-[#2F4538] bg-[#2F4538] text-[#F6F3EC]"
                                : "border-[#1A1B1A]/18 bg-[#FBF9F4] text-[#1A1B1A] hover:border-[#2F4538]"
                            }`}
                          >
                            <Icon
                              className={`mt-0.5 h-4 w-4 shrink-0 ${
                                selected ? "text-[#D4BC8B]" : "text-[#9E7C47]"
                              }`}
                              aria-hidden="true"
                            />
                            <span className="min-w-0">
                              <span className="block text-[14px] font-medium">
                                {opt.label}
                              </span>
                              <span
                                className={`mt-1 block text-[12px] leading-snug ${
                                  selected
                                    ? "text-[#F6F3EC]/80"
                                    : "text-[#1A1B1A]/65"
                                }`}
                              >
                                {opt.hint}
                              </span>
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>

                  {/* Step 2: Tax Regime */}
                  <fieldset className="space-y-3 border-t border-[#1A1B1A]/12 pt-7">
                    <legend
                      className="flex items-center gap-2 text-[11px] font-medium tracking-[0.16em] uppercase text-[#2F4538]"
                      style={{ fontFamily: "var(--font-mono), monospace" }}
                    >
                      <span>B.</span>
                      <span>Régimen tributario</span>
                    </legend>
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {REGIMES.map((opt) => {
                        const selected = regime === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            aria-pressed={selected}
                            onClick={() => {
                              setRegime(opt.id);
                              setSubmission(null);
                            }}
                            className={`border p-3.5 text-left transition-colors ${
                              selected
                                ? "border-[#2F4538] bg-[#EDE8DC] shadow-[inset_3px_0_0_#2F4538]"
                                : "border-[#1A1B1A]/15 bg-[#FBF9F4] hover:border-[#9E7C47]"
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[13px] font-semibold text-[#1A1B1A]">
                                {opt.shortLabel}
                              </span>
                              {selected && (
                                <span
                                  aria-hidden="true"
                                  className="h-2 w-2 rounded-full bg-[#2F4538]"
                                />
                              )}
                            </div>
                            <p className="mt-1 text-[12px] leading-relaxed text-[#1A1B1A]/68">
                              {opt.summary}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>

                  {/* Step 3: Payroll Headcount Slider */}
                  <div className="space-y-4 border-t border-[#1A1B1A]/12 pt-7">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <label
                        htmlFor="jibaja-headcount"
                        className="flex items-center gap-2 text-[11px] font-medium tracking-[0.16em] uppercase text-[#2F4538]"
                        style={{ fontFamily: "var(--font-mono), monospace" }}
                      >
                        <span>C.</span>
                        <span>Colaboradores en planilla</span>
                      </label>
                      <span
                        className="text-[1.25rem] font-medium tabular-nums text-[#1A1B1A]"
                        style={{ fontFamily: "var(--font-mono), monospace" }}
                      >
                        {headcount}{" "}
                        <span className="text-[11px] font-normal text-[#1A1B1A]/60">
                          {headcount === 1 ? "colaborador" : "colaboradores"}
                        </span>
                      </span>
                    </div>

                    <div>
                      <input
                        id="jibaja-headcount"
                        type="range"
                        min={0}
                        max={40}
                        step={1}
                        value={headcount}
                        onChange={(event) => {
                          setHeadcount(Number(event.target.value));
                          setSubmission(null);
                        }}
                        aria-label="Número de colaboradores en planilla entre 0 y 40"
                        className="h-2 w-full cursor-pointer appearance-none bg-[#DDD6C7] accent-[#2F4538] [&::-moz-range-thumb]:h-5 [&::-moz-range-thumb]:w-5 [&::-moz-range-thumb]:rounded-none [&::-moz-range-thumb]:border [&::-moz-range-thumb]:border-[#F6F3EC] [&::-moz-range-thumb]:bg-[#2F4538] [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-none [&::-webkit-slider-thumb]:border [&::-webkit-slider-thumb]:border-[#F6F3EC] [&::-webkit-slider-thumb]:bg-[#2F4538]"
                      />
                      <div
                        className="mt-2 flex justify-between text-[10px] tabular-nums text-[#1A1B1A]/55"
                        style={{ fontFamily: "var(--font-mono), monospace" }}
                      >
                        <span>0</span>
                        <span>10</span>
                        <span>20</span>
                        <span>30</span>
                        <span>40</span>
                      </div>
                    </div>
                  </div>

                  {/* Step 4: Monthly Invoices Bracket */}
                  <fieldset className="space-y-3 border-t border-[#1A1B1A]/12 pt-7">
                    <legend
                      className="flex items-center gap-2 text-[11px] font-medium tracking-[0.16em] uppercase text-[#2F4538]"
                      style={{ fontFamily: "var(--font-mono), monospace" }}
                    >
                      <span>D.</span>
                      <span>Comprobantes mensuales (emitidos + recibidos)</span>
                    </legend>
                    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                      {INVOICE_BRACKETS.map((opt) => {
                        const selected = invoices === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            aria-pressed={selected}
                            onClick={() => {
                              setInvoices(opt.id);
                              setSubmission(null);
                            }}
                            className={`min-h-[58px] border px-2.5 py-2.5 text-center transition-colors ${
                              selected
                                ? "border-[#2F4538] bg-[#2F4538] text-[#F6F3EC]"
                                : "border-[#1A1B1A]/18 bg-[#FBF9F4] text-[#1A1B1A] hover:border-[#9E7C47]"
                            }`}
                          >
                            <span
                              className="block text-[13px] font-semibold tabular-nums"
                              style={{ fontFamily: "var(--font-mono), monospace" }}
                            >
                              {opt.label}
                            </span>
                            <span
                              className={`mt-0.5 block text-[10px] ${
                                selected ? "text-[#F6F3EC]/80" : "text-[#1A1B1A]/60"
                              }`}
                            >
                              {opt.id === "300+" ? "por mes" : "al mes"}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>
                </div>

                {/* Live Deterministic Summary + Brief Form */}
                <div className="min-w-0 border border-[#1A1B1A]/20 bg-[#FBF9F4] lg:sticky lg:top-24 lg:col-span-6">
                  <div className="border-b border-[#1A1B1A]/15 bg-[#2F4538] px-5 py-5 text-[#F6F3EC] sm:px-7">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p
                        className="text-[10px] font-medium tracking-[0.2em] uppercase text-[#E2CEAA]"
                        style={{ fontFamily: "var(--font-mono), monospace" }}
                      >
                        Resumen orientativo en tiempo real
                      </p>
                      <span
                        className="border border-[#F6F3EC]/25 px-2 py-0.5 text-[10px] tracking-[0.12em] uppercase text-[#F6F3EC]"
                        style={{ fontFamily: "var(--font-mono), monospace" }}
                      >
                        {profile === "empresa" ? "Empresa" : "Persona natural"} ·{" "}
                        {activeRegime.shortLabel}
                      </span>
                    </div>

                    <div className="mt-5 flex flex-wrap items-baseline justify-between gap-3">
                      <div>
                        <p
                          className="text-[10px] tracking-[0.16em] uppercase text-[#F6F3EC]/70"
                          style={{ fontFamily: "var(--font-mono), monospace" }}
                        >
                          Rango mensual estrictamente referencial
                        </p>
                        <p
                          className="mt-1 text-[2rem] leading-none font-medium tabular-nums sm:text-[2.35rem]"
                          style={{
                            fontFamily: "var(--font-cormorant), Georgia, serif",
                          }}
                        >
                          {recommendation.rangeLabel}
                          <span
                            className="ml-2 text-[12px] font-normal text-[#F6F3EC]/75"
                            style={{ fontFamily: "var(--font-mono), monospace" }}
                          >
                            / mes
                          </span>
                        </p>
                      </div>
                      <span
                        className="text-[11px] tabular-nums text-[#F6F3EC]/80"
                        style={{ fontFamily: "var(--font-mono), monospace" }}
                      >
                        {headcount} en planilla · {activeInvoices.label} doc.
                      </span>
                    </div>
                  </div>

                  <div className="space-y-6 p-5 sm:p-7">
                    {recommendation.advisoryNote && (
                      <div className="border-l-2 border-[#9E7C47] bg-[#F2ECDF] px-4 py-3 text-[12.5px] leading-relaxed text-[#1A1B1A]/85">
                        {recommendation.advisoryNote}
                      </div>
                    )}

                    {/* Recommended Bundle */}
                    <div>
                      <p
                        className="text-[10px] font-medium tracking-[0.18em] uppercase text-[#2F4538]"
                        style={{ fontFamily: "var(--font-mono), monospace" }}
                      >
                        Paquete sugerido
                      </p>
                      <ul className="mt-2.5 flex flex-wrap gap-2">
                        {recommendation.bundle.map((item) => (
                          <li
                            key={item}
                            className="border border-[#2F4538]/30 bg-[#F6F3EC] px-3 py-1.5 text-[12px] font-medium text-[#1A1B1A]"
                          >
                            {item}
                          </li>
                        ))}
                      </ul>
                      {recommendation.oneOffNote && (
                        <p className="mt-2.5 text-[12px] leading-relaxed text-[#1A1B1A]/68">
                          <span className="font-medium text-[#2F4538]">Nota:</span>{" "}
                          {recommendation.oneOffNote}
                        </p>
                      )}
                    </div>

                    {/* Key Compliance Checkpoints */}
                    <div className="border-t border-[#1A1B1A]/12 pt-5">
                      <p
                        className="text-[10px] font-medium tracking-[0.18em] uppercase text-[#2F4538]"
                        style={{ fontFamily: "var(--font-mono), monospace" }}
                      >
                        Puntos clave de cumplimiento
                      </p>
                      <dl className="mt-3 divide-y divide-[#1A1B1A]/10 text-[13px]">
                        <div className="grid gap-1 py-2.5 sm:grid-cols-12 sm:gap-3">
                          <dt
                            className="text-[10px] font-medium tracking-[0.14em] uppercase text-[#7A5E31] sm:col-span-4 sm:pt-0.5"
                            style={{ fontFamily: "var(--font-mono), monospace" }}
                          >
                            PDT / Declaración
                          </dt>
                          <dd className="leading-relaxed text-[#1A1B1A]/82 sm:col-span-8">
                            {recommendation.checkpoints.pdt}
                          </dd>
                        </div>
                        <div className="grid gap-1 py-2.5 sm:grid-cols-12 sm:gap-3">
                          <dt
                            className="text-[10px] font-medium tracking-[0.14em] uppercase text-[#7A5E31] sm:col-span-4 sm:pt-0.5"
                            style={{ fontFamily: "var(--font-mono), monospace" }}
                          >
                            Libros electrónicos
                          </dt>
                          <dd className="leading-relaxed text-[#1A1B1A]/82 sm:col-span-8">
                            {recommendation.checkpoints.books}
                          </dd>
                        </div>
                        <div className="grid gap-1 py-2.5 sm:grid-cols-12 sm:gap-3">
                          <dt
                            className="text-[10px] font-medium tracking-[0.14em] uppercase text-[#7A5E31] sm:col-span-4 sm:pt-0.5"
                            style={{ fontFamily: "var(--font-mono), monospace" }}
                          >
                            Planilla PLAME
                          </dt>
                          <dd className="leading-relaxed text-[#1A1B1A]/82 sm:col-span-8">
                            {recommendation.checkpoints.plame}
                          </dd>
                        </div>
                      </dl>
                    </div>

                    <p className="border-t border-[#1A1B1A]/12 pt-4 text-[11.5px] leading-relaxed text-[#1A1B1A]/62">
                      Cálculo estrictamente referencial para orientar el primer
                      alcance. La cotización formal se confirma tras revisar
                      actividad económica, situación fiscal previa y carga real
                      de documentación.
                    </p>

                    {/* Inline Brief Form or Confirmation Card */}
                    <AnimatePresence mode="wait">
                      {!submission ? (
                        <motion.form
                          key="brief-form"
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -6 }}
                          transition={{ duration: 0.24, ease: EASE_EDITORIAL }}
                          onSubmit={handleSubmitBrief}
                          noValidate
                          className="space-y-4 border-t border-[#1A1B1A]/15 pt-5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <h3
                              className="text-[1.35rem] leading-tight font-medium text-[#1A1B1A]"
                              style={{
                                fontFamily: "var(--font-cormorant), Georgia, serif",
                              }}
                            >
                              Preparar resumen de consulta
                            </h3>
                            <span
                              className="text-[10px] tracking-[0.14em] uppercase text-[#1A1B1A]/50"
                              style={{ fontFamily: "var(--font-mono), monospace" }}
                            >
                              Ref. {STUDIO_INFO.proposalCode}
                            </span>
                          </div>

                          <div className="grid gap-3.5 sm:grid-cols-2">
                            <div>
                              <label
                                htmlFor="jibaja-contact-name"
                                className="block text-[10px] font-medium tracking-[0.14em] uppercase text-[#1A1B1A]/70"
                                style={{ fontFamily: "var(--font-mono), monospace" }}
                              >
                                Nombre o razón social *
                              </label>
                              <input
                                id="jibaja-contact-name"
                                type="text"
                                value={contactName}
                                onChange={(e) => setContactName(e.target.value)}
                                placeholder="Ej. Inversiones Santa Beatriz S.A.C."
                                className="mt-1.5 w-full border border-[#1A1B1A]/22 bg-[#F6F3EC] px-3 py-2.5 text-[13px] text-[#1A1B1A] placeholder:text-[#1A1B1A]/40 focus:border-[#2F4538] focus:outline-none"
                              />
                            </div>
                            <div>
                              <label
                                htmlFor="jibaja-contact-channel"
                                className="block text-[10px] font-medium tracking-[0.14em] uppercase text-[#1A1B1A]/70"
                                style={{ fontFamily: "var(--font-mono), monospace" }}
                              >
                                Correo o teléfono *
                              </label>
                              <input
                                id="jibaja-contact-channel"
                                type="text"
                                value={contactChannel}
                                onChange={(e) => setContactChannel(e.target.value)}
                                placeholder="Ej. gerencia@suempresa.pe"
                                className="mt-1.5 w-full border border-[#1A1B1A]/22 bg-[#F6F3EC] px-3 py-2.5 text-[13px] text-[#1A1B1A] placeholder:text-[#1A1B1A]/40 focus:border-[#2F4538] focus:outline-none"
                              />
                            </div>
                          </div>

                          <div>
                            <label
                              htmlFor="jibaja-contact-note"
                              className="block text-[10px] font-medium tracking-[0.14em] uppercase text-[#1A1B1A]/70"
                              style={{ fontFamily: "var(--font-mono), monospace" }}
                            >
                              Detalle adicional (opcional)
                            </label>
                            <textarea
                              id="jibaja-contact-note"
                              rows={2}
                              value={note}
                              onChange={(e) => setNote(e.target.value)}
                              placeholder="Ej. Inicio de actividades, regularización de meses previos o cambio de estudio."
                              className="mt-1.5 w-full resize-none border border-[#1A1B1A]/22 bg-[#F6F3EC] px-3 py-2 text-[13px] text-[#1A1B1A] placeholder:text-[#1A1B1A]/40 focus:border-[#2F4538] focus:outline-none"
                            />
                          </div>

                          {formError && (
                            <p
                              role="alert"
                              className="border-l-2 border-[#7A3E2E] bg-[#F5EAE6] px-3 py-2 text-[12px] text-[#5E2C20]"
                            >
                              {formError}
                            </p>
                          )}

                          <button
                            type="submit"
                            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 bg-[#1A1B1A] px-5 py-3 text-[11px] font-medium tracking-[0.14em] uppercase text-[#F6F3EC] transition-colors hover:bg-[#2F4538]"
                          >
                            <FileCheck2 className="h-4 w-4" aria-hidden="true" />
                            Generar hoja de resumen
                          </button>
                        </motion.form>
                      ) : (
                        <motion.div
                          key="brief-confirmation"
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -6 }}
                          transition={{ duration: 0.24, ease: EASE_EDITORIAL }}
                          role="status"
                          aria-live="polite"
                          className="space-y-4 border border-[#2F4538] bg-[#F3EFE4] p-4 sm:p-5"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#1A1B1A]/12 pb-3">
                            <div>
                              <p
                                className="text-[10px] font-medium tracking-[0.18em] uppercase text-[#2F4538]"
                                style={{ fontFamily: "var(--font-mono), monospace" }}
                              >
                                Resumen listo para compartir
                              </p>
                              <h3
                                className="mt-1 text-[1.4rem] leading-tight font-medium text-[#1A1B1A]"
                                style={{
                                  fontFamily: "var(--font-cormorant), Georgia, serif",
                                }}
                              >
                                Código {submission.code}
                              </h3>
                            </div>
                            <span
                              className="border border-[#2F4538] px-2.5 py-1 text-[11px] font-medium tabular-nums text-[#2F4538]"
                              style={{ fontFamily: "var(--font-mono), monospace" }}
                            >
                              {submission.code}
                            </span>
                          </div>

                          <dl className="grid grid-cols-1 gap-2 text-[12.5px] sm:grid-cols-2">
                            <div>
                              <dt className="text-[#1A1B1A]/55">Solicitante</dt>
                              <dd className="font-medium text-[#1A1B1A] break-words">
                                {submission.contactName}
                              </dd>
                            </div>
                            <div>
                              <dt className="text-[#1A1B1A]/55">Canal</dt>
                              <dd className="font-medium text-[#1A1B1A] break-words">
                                {submission.contactChannel}
                              </dd>
                            </div>
                            <div>
                              <dt className="text-[#1A1B1A]/55">Perfil y régimen</dt>
                              <dd className="font-medium text-[#1A1B1A]">
                                {submission.profileLabel} · {submission.regimeLabel}
                              </dd>
                            </div>
                            <div>
                              <dt className="text-[#1A1B1A]/55">
                                Honorario referencial
                              </dt>
                              <dd
                                className="font-medium tabular-nums text-[#2F4538]"
                                style={{ fontFamily: "var(--font-mono), monospace" }}
                              >
                                {submission.rangeLabel} / mes
                              </dd>
                            </div>
                          </dl>

                          <div className="flex flex-col gap-2.5 pt-1 sm:flex-row">
                            <button
                              type="button"
                              onClick={handleCopySummary}
                              className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-2 bg-[#2F4538] px-4 py-2 text-[11px] font-medium tracking-[0.12em] uppercase text-[#F6F3EC] transition-colors hover:bg-[#1A1B1A]"
                            >
                              {copiedSummary ? (
                                <>
                                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                                  Resumen copiado
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                                  Copiar resumen
                                </>
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setSubmission(null);
                                setCopiedSummary(false);
                                setCopyFallbackNotice(false);
                              }}
                              className="inline-flex min-h-[42px] items-center justify-center gap-2 border border-[#1A1B1A]/25 px-4 py-2 text-[11px] font-medium tracking-[0.12em] uppercase text-[#1A1B1A] transition-colors hover:border-[#2F4538] hover:text-[#2F4538]"
                            >
                              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                              Editar datos
                            </button>
                          </div>

                          {copyFallbackNotice && (
                            <p className="text-[11.5px] text-[#5E2C20]">
                              No se pudo copiar automáticamente. Puede enviar sus
                              datos e indicar el código {submission.code} a{" "}
                              {STUDIO_INFO.email}.
                            </p>
                          )}

                          <p className="text-[11.5px] leading-relaxed text-[#1A1B1A]/65">
                            Este resumen se genera en su navegador como ficha
                            referencial. Para enviarlo al estudio, escríbanos a{" "}
                            <a
                              href={STUDIO_INFO.emailHref}
                              className="underline decoration-[#9E7C47] underline-offset-4 text-[#1A1B1A]"
                            >
                              {STUDIO_INFO.email}
                            </a>{" "}
                            o llame al{" "}
                            <a
                              href={STUDIO_INFO.phoneHref}
                              className="underline decoration-[#9E7C47] underline-offset-4 text-[#1A1B1A]"
                            >
                              {STUDIO_INFO.phone}
                            </a>
                            .
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Subtle Editorial Commitment Strip */}
          <section
            aria-label="Compromiso institucional"
            className="bg-[#2F4538] px-5 py-16 text-[#F6F3EC] sm:px-8 sm:py-20 lg:px-10 lg:py-24"
          >
            <div className="mx-auto max-w-6xl">
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.6, ease: EASE_EDITORIAL }}
                className="border-b border-[#F6F3EC]/18 pb-10"
              >
                <p
                  className="text-[11px] font-medium tracking-[0.2em] uppercase text-[#DEC9A2]"
                  style={{ fontFamily: "var(--font-mono), monospace" }}
                >
                  03 / Método de trabajo
                </p>
                <blockquote
                  className="mt-4 max-w-3xl text-[1.95rem] leading-[1.2] font-normal italic text-[#F6F3EC] sm:text-[2.6rem]"
                  style={{ fontFamily: "var(--font-cormorant), Georgia, serif" }}
                >
                  “El orden contable no empieza en la fiscalización: se construye
                  mes a mes con información clara, respaldo documental y criterio.”
                </blockquote>
              </motion.div>

              <div className="mt-10 grid gap-8 md:grid-cols-3 md:gap-10">
                {COMMITMENT_PILLARS.map((pillar) => (
                  <div
                    key={pillar.index}
                    className="border-t border-[#F6F3EC]/15 pt-5 first:border-t-0 first:pt-0 md:border-t-0 md:border-l md:pt-0 md:pl-7 md:first:border-l-0 md:first:pl-0"
                  >
                    <span
                      className="text-[11px] font-medium tabular-nums text-[#DEC9A2]"
                      style={{ fontFamily: "var(--font-mono), monospace" }}
                    >
                      {pillar.index}
                    </span>
                    <h3
                      className="mt-2.5 text-[1.5rem] leading-tight font-medium text-[#F6F3EC]"
                      style={{ fontFamily: "var(--font-cormorant), Georgia, serif" }}
                    >
                      {pillar.title}
                    </h3>
                    <p className="mt-3 text-[13.5px] leading-[1.7] text-[#F6F3EC]/78">
                      {pillar.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Contact Section */}
          <section
            id="contacto"
            className="scroll-mt-24 px-5 py-16 sm:px-8 sm:py-20 lg:px-10 lg:py-24"
          >
            <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-5">
                <p
                  className="text-[11px] font-medium tracking-[0.2em] uppercase text-[#2F4538]"
                  style={{ fontFamily: "var(--font-mono), monospace" }}
                >
                  04 / Contacto directo
                </p>
                <h2
                  className="mt-3 text-[2.1rem] leading-[1.08] font-medium tracking-[-0.02em] text-[#1A1B1A] sm:text-5xl"
                  style={{ fontFamily: "var(--font-cormorant), Georgia, serif" }}
                >
                  Coordinación presencial y digital
                </h2>
                <p className="mt-5 text-[14.5px] leading-[1.72] text-[#1A1B1A]/76">
                  Atendemos consultas de empresas constituidas, negocios en
                  formalización y personas naturales desde nuestra oficina en
                  Jesús María. Si ya cuenta con su código del orientador, puede
                  incluirlo en el asunto de su mensaje.
                </p>
                <a
                  href={STUDIO_INFO.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 inline-flex items-center gap-2 border-b border-[#9E7C47] pb-1 text-[12px] font-medium tracking-[0.12em] uppercase text-[#1A1B1A] transition-colors hover:border-[#2F4538] hover:text-[#2F4538]"
                >
                  Visitar {STUDIO_INFO.websiteLabel}
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>

              <div className="min-w-0 lg:col-span-7">
                <dl className="divide-y divide-[#1A1B1A]/15 border-t border-b border-[#1A1B1A]/15">
                  <div className="grid gap-2 py-6 sm:grid-cols-12 sm:items-center sm:gap-4">
                    <dt
                      className="flex items-center gap-2.5 text-[11px] font-medium tracking-[0.16em] uppercase text-[#2F4538] sm:col-span-4"
                      style={{ fontFamily: "var(--font-mono), monospace" }}
                    >
                      <MapPin className="h-4 w-4 shrink-0 text-[#9E7C47]" aria-hidden="true" />
                      Dirección
                    </dt>
                    <dd className="text-[15px] text-[#1A1B1A] sm:col-span-8">
                      {STUDIO_INFO.address}
                    </dd>
                  </div>

                  <div className="grid gap-2 py-6 sm:grid-cols-12 sm:items-center sm:gap-4">
                    <dt
                      className="flex items-center gap-2.5 text-[11px] font-medium tracking-[0.16em] uppercase text-[#2F4538] sm:col-span-4"
                      style={{ fontFamily: "var(--font-mono), monospace" }}
                    >
                      <Phone className="h-4 w-4 shrink-0 text-[#9E7C47]" aria-hidden="true" />
                      Teléfono
                    </dt>
                    <dd className="sm:col-span-8">
                      <a
                        href={STUDIO_INFO.phoneHref}
                        className="text-[16px] font-medium tabular-nums text-[#1A1B1A] transition-colors hover:text-[#2F4538]"
                        style={{ fontFamily: "var(--font-mono), monospace" }}
                      >
                        {STUDIO_INFO.phone}
                      </a>
                    </dd>
                  </div>

                  <div className="grid gap-2 py-6 sm:grid-cols-12 sm:items-center sm:gap-4">
                    <dt
                      className="flex items-center gap-2.5 text-[11px] font-medium tracking-[0.16em] uppercase text-[#2F4538] sm:col-span-4"
                      style={{ fontFamily: "var(--font-mono), monospace" }}
                    >
                      <Mail className="h-4 w-4 shrink-0 text-[#9E7C47]" aria-hidden="true" />
                      Correo
                    </dt>
                    <dd className="min-w-0 sm:col-span-8">
                      <a
                        href={STUDIO_INFO.emailHref}
                        className="break-all text-[15px] font-medium text-[#1A1B1A] underline decoration-[#9E7C47]/70 underline-offset-4 transition-colors hover:text-[#2F4538] hover:decoration-[#2F4538]"
                      >
                        {STUDIO_INFO.email}
                      </a>
                    </dd>
                  </div>

                  <div className="grid gap-2 py-6 sm:grid-cols-12 sm:items-center sm:gap-4">
                    <dt
                      className="text-[11px] font-medium tracking-[0.16em] uppercase text-[#2F4538] sm:col-span-4"
                      style={{ fontFamily: "var(--font-mono), monospace" }}
                    >
                      Cobertura
                    </dt>
                    <dd className="text-[14.5px] text-[#1A1B1A]/80 sm:col-span-8">
                      Empresas (NRUS, RER, MYPE Tributario, Régimen General) y
                      personas naturales
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          </section>
        </main>

        {/* Footer with pb-24 clearance for floating proposal bar */}
        <footer className="border-t border-[#1A1B1A]/15 bg-[#EFECE3] px-5 pt-10 pb-24 sm:px-8 lg:px-10">
          <div className="mx-auto max-w-6xl">
            <div className="flex flex-col justify-between gap-6 border-b border-[#1A1B1A]/12 pb-8 sm:flex-row sm:items-end">
              <div>
                <p
                  className="text-[1.75rem] leading-none font-medium text-[#1A1B1A]"
                  style={{ fontFamily: "var(--font-cormorant), Georgia, serif" }}
                >
                  {STUDIO_INFO.name}
                </p>
                <p className="mt-2 text-[12.5px] text-[#1A1B1A]/65">
                  {STUDIO_INFO.address} · {STUDIO_INFO.phone}
                </p>
              </div>

              <div className="flex flex-wrap gap-x-6 gap-y-2 text-[11px] font-medium tracking-[0.12em] uppercase text-[#1A1B1A]/70">
                <a href="#servicios" className="hover:text-[#2F4538]">
                  Servicios
                </a>
                <a href="#orientador" className="hover:text-[#2F4538]">
                  Orientador
                </a>
                <a href="#contacto" className="hover:text-[#2F4538]">
                  Contacto
                </a>
                <a
                  href={STUDIO_INFO.emailHref}
                  className="hover:text-[#2F4538]"
                >
                  {STUDIO_INFO.email}
                </a>
              </div>
            </div>

            <p className="mt-6 text-[11.5px] leading-relaxed text-[#1A1B1A]/62">
              Muestra web inicial preparada para Estudio Contable Jibaja (Jesús
              María) · ¿Deseas la versión completa con mayor diseño, animaciones e
              impacto? Escribe a{" "}
              <a
                href="mailto:gatodurmiendo1342@gmail.com"
                className="underline decoration-[#9E7C47] underline-offset-4 text-[#1A1B1A] transition-colors hover:text-[#2F4538]"
              >
                gatodurmiendo1342@gmail.com
              </a>
            </p>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}
