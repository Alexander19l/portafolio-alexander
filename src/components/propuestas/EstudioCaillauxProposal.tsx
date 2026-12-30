"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  Mail,
  MapPin,
  Menu,
  Phone,
  RotateCcw,
  ShieldCheck,
  X,
} from "lucide-react";

type ClientProfile = "Empresa" | "Persona o familia";
type MatterFocus =
  | "Corporativo y contratos"
  | "Civil y patrimonial"
  | "Laboral y cumplimiento"
  | "Evaluación integral";
type UrgencyLevel = "Esta semana" | "Planificado";

interface NavItem {
  readonly href: string;
  readonly label: string;
}

interface PillarItem {
  readonly roman: string;
  readonly index: string;
  readonly title: string;
  readonly subtitle: string;
  readonly description: string;
}

interface MethodStage {
  readonly index: string;
  readonly title: string;
  readonly detail: string;
}

interface MatterMeta {
  readonly id: MatterFocus;
  readonly code: string;
  readonly summary: string;
  readonly checklist: readonly [string, string, string];
}

const REFERENCE_CODE = "CAI-SC-803";
const STUDIO_NAME = "Estudio Caillaux";
const STUDIO_ADDRESS = "Calle Mar Coral 164, Urb. Neptuno, Santiago de Surco, Lima";
const STUDIO_ADDRESS_SHORT = "Calle Mar Coral 164, Urb. Neptuno, Santiago de Surco";
const STUDIO_PHONE_DISPLAY = "+51 961 762 888";
const STUDIO_PHONE_HREF = "tel:+51961762888";
const STUDIO_EMAIL = "recepcion@estudiocaillaux.com";
const STUDIO_WEBSITE_URL = "https://estudiocaillaux.com";
const PORTFOLIO_CONTACT_EMAIL = "gatodurmiendo1342@gmail.com";

const EASE_EDITORIAL = [0.22, 1, 0.36, 1] as const;

const DISPLAY_FONT = {
  fontFamily: "var(--font-instrument), Georgia, serif",
} as const;

const BODY_FONT = {
  fontFamily: "var(--font-dm-sans), sans-serif",
} as const;

const MONO_FONT = {
  fontFamily: "var(--font-mono), monospace",
} as const;

const NAV_ITEMS: readonly NavItem[] = [
  { href: "#servicios", label: "Servicios" },
  { href: "#enfoque", label: "Enfoque" },
  { href: "#consulta", label: "Consulta" },
  { href: "#contacto", label: "Contacto" },
];

const CLIENT_PROFILES: readonly {
  readonly value: ClientProfile;
  readonly caption: string;
}[] = [
  {
    value: "Empresa",
    caption: "Directorios, gerencias, operaciones y contratos",
  },
  {
    value: "Persona o familia",
    caption: "Asuntos civiles, patrimonio y decisiones personales",
  },
];

const MATTERS: readonly MatterMeta[] = [
  {
    id: "Corporativo y contratos",
    code: "CC-01",
    summary: "Estructuración societaria, acuerdos comerciales y revisión contractual.",
    checklist: [
      "Objeto del contrato o acuerdo principal y partes involucradas.",
      "Contratos vigentes, adendas o comunicaciones relevantes.",
      "Hitos clave, fechas límite o riesgos que desea priorizar.",
    ],
  },
  {
    id: "Civil y patrimonial",
    code: "CP-02",
    summary: "Resguardo patrimonial, obligaciones civiles y ordenamiento documental.",
    checklist: [
      "Naturaleza del bien, acuerdo u obligación materia de consulta.",
      "Antecedentes registrales o escrituras que tenga disponibles.",
      "Objetivo esperado: prevención, negociación o defensa técnica.",
    ],
  },
  {
    id: "Laboral y cumplimiento",
    code: "LC-03",
    summary: "Prevención de contingencias laborales, políticas internas y cumplimiento.",
    checklist: [
      "Contexto de la relación laboral o del requerimiento recibido.",
      "Contratos, reglamentos internos o notificaciones pertinentes.",
      "Plazos administrativos o decisiones internas pendientes.",
    ],
  },
  {
    id: "Evaluación integral",
    code: "EI-04",
    summary: "Diagnóstico multidisciplinario para asuntos que cruzan varias áreas legales.",
    checklist: [
      "Resumen general de la situación y actores que intervienen.",
      "Áreas que percibe comprometidas o dudas prioritarias.",
      "Resultado concreto que necesita ordenar en la primera reunión.",
    ],
  },
];

const URGENCY_OPTIONS: readonly {
  readonly value: UrgencyLevel;
  readonly caption: string;
}[] = [
  {
    value: "Esta semana",
    caption: "Priorización sugerida para coordinar primera reunión",
  },
  {
    value: "Planificado",
    caption: "Revisión preventiva con agenda flexible",
  },
];

const PILLARS: readonly PillarItem[] = [
  {
    roman: "I",
    index: "01",
    title: "Asesoría integral",
    subtitle: "Criterio unificado",
    description:
      "Acompañamiento jurídico articulado para empresas y familias, evitando criterios aislados cuando un asunto reúne aristas comerciales, civiles o laborales.",
  },
  {
    roman: "II",
    index: "02",
    title: "Estrategias efectivas",
    subtitle: "Decisión informada",
    description:
      "Lectura serena del escenario y evaluación objetiva de alternativas para definir rutas viables, reducir contingencias y sostener cada posición con fundamento.",
  },
  {
    roman: "III",
    index: "03",
    title: "Confidencialidad estricta",
    subtitle: "Reserva absoluta",
    description:
      "Manejo discreto de antecedentes, documentos y conversaciones desde la coordinación inicial, resguardando la privacidad de cada cliente en todo momento.",
  },
  {
    roman: "IV",
    index: "04",
    title: "Equipo multidisciplinario",
    subtitle: "Mirada complementaria",
    description:
      "Trabajo coordinado entre especialistas de distintas ramas del derecho para ofrecer análisis completo y seguimiento consistente en cada etapa del caso.",
  },
];

const METHOD_STAGES: readonly MethodStage[] = [
  {
    index: "01",
    title: "Escucha reservada",
    detail:
      "La primera conversación se dedica a comprender los hechos, el alcance y las prioridades bajo estricta reserva, sin exponer información innecesaria antes de tiempo.",
  },
  {
    index: "02",
    title: "Diagnóstico y ruta",
    detail:
      "Contrastamos la documentación base desde una perspectiva multidisciplinaria para presentar escenarios claros, riesgos concretos y opciones de acción ordenadas.",
  },
  {
    index: "03",
    title: "Acompañamiento continuo",
    detail:
      "Ejecutamos la estrategia definida con comunicación directa, trazabilidad documental y seguimiento cercano hasta concluir el encargo o la negociación.",
  },
];

const MATTER_BY_ID: Record<MatterFocus, MatterMeta> = {
  "Corporativo y contratos": MATTERS[0],
  "Civil y patrimonial": MATTERS[1],
  "Laboral y cumplimiento": MATTERS[2],
  "Evaluación integral": MATTERS[3],
};

function copyTextFallback(text: string): boolean {
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.top = "-9999px";
  textarea.style.left = "-9999px";
  document.body.appendChild(textarea);
  textarea.select();
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  }
  document.body.removeChild(textarea);
  return ok;
}

export function EstudioCaillauxProposal() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  const [profile, setProfile] = useState<ClientProfile>("Empresa");
  const [matter, setMatter] = useState<MatterFocus>("Corporativo y contratos");
  const [urgency, setUrgency] = useState<UrgencyLevel>("Esta semana");
  const [clientName, setClientName] = useState("");
  const [contextNote, setContextNote] = useState("");

  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "error">("idle");
  const [emailCopied, setEmailCopied] = useState(false);

  const nameInputId = useId();
  const contextInputId = useId();

  useEffect(() => {
    function handleScroll() {
      setIsScrolled(window.scrollY > 18);
    }
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileMenuOpen]);

  const activeMatter = MATTER_BY_ID[matter];
  const trimmedName = clientName.trim();
  const trimmedContext = contextNote.trim();

  const dossierSummaryText = useMemo(() => {
    const lines = [
      `ESTUDIO CAILLAUX — RESUMEN CONFIDENCIAL DE CONSULTA`,
      `Referencia: ${REFERENCE_CODE} (borrador local)`,
      `Sede: ${STUDIO_ADDRESS_SHORT}`,
      ``,
      `Perfil: ${profile}`,
      `Materia principal: ${matter} (${activeMatter.code})`,
      `Horizonte de atención: ${urgency}`,
      `Remitente: ${trimmedName || "Por confirmar en primera conversación"}`,
      `Contexto general: ${trimmedContext || "Sin detalle preliminar (se expondrá en reunión reservada)."}`,
      ``,
      `Puntos sugeridos para preparar:`,
      ...activeMatter.checklist.map((item, idx) => `${idx + 1}. ${item}`),
      ``,
      `Contacto del estudio: ${STUDIO_EMAIL} · ${STUDIO_PHONE_DISPLAY}`,
    ];
    return lines.join("\n");
  }, [profile, matter, activeMatter, urgency, trimmedName, trimmedContext]);

  const mailtoHref = useMemo(() => {
    const subject = `Solicitud de consulta reservada — ${REFERENCE_CODE} (${matter})`;
    return `mailto:${STUDIO_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(dossierSummaryText)}`;
  }, [matter, dossierSummaryText]);

  const hasCustomInput =
    profile !== "Empresa" ||
    matter !== "Corporativo y contratos" ||
    urgency !== "Esta semana" ||
    trimmedName.length > 0 ||
    trimmedContext.length > 0;

  async function handleCopySummary() {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(dossierSummaryText);
      } else {
        const copied = copyTextFallback(dossierSummaryText);
        if (!copied) {
          setCopyStatus("error");
          window.setTimeout(() => setCopyStatus("idle"), 2600);
          return;
        }
      }
      setCopyStatus("copied");
      window.setTimeout(() => setCopyStatus("idle"), 2400);
    } catch {
      const copied = copyTextFallback(dossierSummaryText);
      setCopyStatus(copied ? "copied" : "error");
      window.setTimeout(() => setCopyStatus("idle"), 2600);
    }
  }

  async function handleCopyEmail() {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(STUDIO_EMAIL);
      } else if (!copyTextFallback(STUDIO_EMAIL)) {
        return;
      }
      setEmailCopied(true);
      window.setTimeout(() => setEmailCopied(false), 2000);
    } catch {
      if (copyTextFallback(STUDIO_EMAIL)) {
        setEmailCopied(true);
        window.setTimeout(() => setEmailCopied(false), 2000);
      }
    }
  }

  function handleResetBrief() {
    setProfile("Empresa");
    setMatter("Corporativo y contratos");
    setUrgency("Esta semana");
    setClientName("");
    setContextNote("");
    setCopyStatus("idle");
  }

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="min-h-screen overflow-x-clip bg-[#F2EFE9] text-[#141413] selection:bg-[#141413] selection:text-[#F2EFE9]"
        style={BODY_FONT}
      >
        {/* 1. Sticky ultra-restrained navbar — uniform capitalization */}
        <header
          className={`sticky top-0 z-50 border-b transition-colors duration-300 ${
            isScrolled
              ? "border-[#141413]/15 bg-[#F2EFE9]/95 backdrop-blur-md"
              : "border-[#141413]/10 bg-[#F2EFE9]/90 backdrop-blur-sm"
          }`}
        >
          <div className="mx-auto flex h-[68px] max-w-[1280px] items-center justify-between px-5 sm:px-8 lg:px-12">
            <a
              href="#inicio"
              className="group flex items-baseline gap-2.5 whitespace-nowrap focus:outline-none focus-visible:ring-1 focus-visible:ring-[#8B7355]"
            >
              <span
                className="text-[26px] leading-none tracking-[-0.01em] text-[#141413] sm:text-[28px]"
                style={DISPLAY_FONT}
              >
                {STUDIO_NAME}
              </span>
              <span
                className="hidden text-[11px] text-[#6B6760] transition-colors group-hover:text-[#141413] md:inline"
                style={MONO_FONT}
              >
                Surco · Lima
              </span>
            </a>

            <nav
              aria-label="Navegación principal"
              className="hidden items-center gap-8 md:flex"
            >
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="text-[14px] font-normal tracking-[0.01em] text-[#141413]/78 transition-colors duration-200 hover:text-[#141413] focus:outline-none focus-visible:ring-1 focus-visible:ring-[#8B7355]"
                >
                  {item.label}
                </a>
              ))}
            </nav>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="estudio-caillaux-mobile-drawer"
              aria-label={mobileMenuOpen ? "Cerrar menú" : "Abrir menú"}
              className="inline-flex h-11 w-11 items-center justify-center border border-[#141413]/15 text-[#141413] transition-colors hover:border-[#141413]/40 md:hidden"
            >
              {mobileMenuOpen ? (
                <X className="h-4 w-4 stroke-[1.6]" />
              ) : (
                <Menu className="h-4 w-4 stroke-[1.6]" />
              )}
            </button>
          </div>

          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.nav
                id="estudio-caillaux-mobile-drawer"
                aria-label="Navegación móvil"
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22, ease: EASE_EDITORIAL }}
                className="border-t border-[#141413]/12 bg-[#F2EFE9] md:hidden"
              >
                <div className="mx-auto max-w-[1280px] divide-y divide-[#141413]/10 px-5 py-2">
                  {NAV_ITEMS.map((item) => (
                    <a
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex min-h-[48px] items-center justify-between text-[15px] font-normal text-[#141413] transition-colors hover:text-[#66533B]"
                    >
                      <span>{item.label}</span>
                      <ArrowRight className="h-3.5 w-3.5 text-[#8B7355]" />
                    </a>
                  ))}
                </div>
                <div className="border-t border-[#141413]/10 px-5 py-4 text-[12px] text-[#6B6760]">
                  <p>{STUDIO_ADDRESS_SHORT}</p>
                  <p className="mt-1" style={MONO_FONT}>
                    {STUDIO_PHONE_DISPLAY}
                  </p>
                </div>
              </motion.nav>
            )}
          </AnimatePresence>
        </header>

        <main id="inicio">
          {/* 2. Quiet architectural hero */}
          <section className="mx-auto max-w-[1280px] px-5 pt-10 pb-16 sm:px-8 sm:pt-14 sm:pb-24 lg:px-12 lg:pt-16">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: EASE_EDITORIAL }}
              className="flex flex-wrap items-center justify-between gap-2 border-b border-[#141413]/12 pb-4 text-[11px] text-[#6B6760]"
            >
              <span className="tracking-[0.04em]" style={MONO_FONT}>
                Santiago de Surco · Lima
              </span>
              <span className="tracking-[0.02em]" style={MONO_FONT}>
                Atención confidencial previa cita
              </span>
            </motion.div>

            <div className="mt-10 grid grid-cols-1 items-end gap-8 lg:mt-14 lg:grid-cols-12 lg:gap-12">
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.75, delay: 0.06, ease: EASE_EDITORIAL }}
                className="lg:col-span-8"
              >
                <h1
                  className="text-[clamp(2.5rem,5.4vw,5.1rem)] font-normal leading-[1.03] tracking-[-0.02em] text-[#141413]"
                  style={DISPLAY_FONT}
                >
                  Asesoría legal integral con criterio estratégico y reserva
                </h1>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.75, delay: 0.14, ease: EASE_EDITORIAL }}
                className="lg:col-span-4 lg:pb-1.5"
              >
                <p className="max-w-[38ch] text-[15px] leading-[1.68] text-[#4E4A44] sm:text-[16px]">
                  Un despacho multidisciplinario en Urb. Neptuno dedicado a
                  acompañar decisiones empresariales y patrimoniales con rigor,
                  discreción y soluciones pensadas para cada caso.
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-4">
                  <a
                    href="#consulta"
                    className="inline-flex min-h-[46px] items-center gap-2.5 bg-[#141413] px-6 py-3 text-[14px] font-medium text-[#F2EFE9] transition-colors duration-200 hover:bg-[#5E4C36] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8B7355] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F2EFE9]"
                  >
                    <span>Preparar consulta reservada</span>
                    <ArrowRight className="h-4 w-4 stroke-[1.6]" />
                  </a>

                  <a
                    href="#servicios"
                    className="border-b border-[#141413]/35 pb-0.5 text-[14px] text-[#141413] transition-colors hover:border-[#8B7355] hover:text-[#5E4C36]"
                  >
                    Revisar pilares
                  </a>
                </div>
              </motion.div>
            </div>

            <motion.figure
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.85, delay: 0.2, ease: EASE_EDITORIAL }}
              className="mt-12 sm:mt-14"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden border border-[#141413]/12 bg-[#DDD7CC] sm:aspect-[16/9]">
                <img
                  src="/images/propuestas/estudio-caillaux.webp"
                  alt="Sala de reuniones principal de arquitectura en travertino y madera nogal, Estudio Caillaux en Santiago de Surco"
                  className="h-full w-full object-cover object-center"
                />
              </div>

              <figcaption className="mt-3.5 flex flex-col gap-1.5 border-b border-[#141413]/12 pb-3.5 text-[12px] text-[#6B6760] sm:flex-row sm:items-center sm:justify-between">
                <span className="flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-[#8B7355]" />
                  <span>{STUDIO_ADDRESS}</span>
                </span>
                <span className="sm:text-right" style={MONO_FONT}>
                  {REFERENCE_CODE} · Monografía legal
                </span>
              </figcaption>
            </motion.figure>
          </section>

          {/* 3. Clean 4-Pillar Editorial Overview */}
          <section
            id="servicios"
            aria-labelledby="servicios-heading"
            className="mx-auto max-w-[1280px] px-5 py-16 sm:px-8 sm:py-24 lg:px-12"
          >
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ duration: 0.6, ease: EASE_EDITORIAL }}
              className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between"
            >
              <div className="max-w-[640px]">
                <p
                  className="text-[11px] tracking-[0.08em] text-[#6B6760]"
                  style={MONO_FONT}
                >
                  01 / Pilares de práctica
                </p>
                <h2
                  id="servicios-heading"
                  className="mt-3 text-[clamp(2.1rem,3.8vw,3.45rem)] font-normal leading-[1.08] tracking-[-0.015em] text-[#141413]"
                  style={DISPLAY_FONT}
                >
                  Cuatro principios que sostienen cada encargo
                </h2>
              </div>

              <p className="max-w-[40ch] text-[14px] leading-[1.65] text-[#6B6760] sm:text-[15px]">
                Nuestra práctica prioriza la claridad analítica, la reserva en el
                trato y la coordinación interdisciplinaria para responder con
                sobriedad frente a escenarios exigentes.
              </p>
            </motion.div>

            <div className="mt-12 grid grid-cols-1 border-t border-b border-[#141413]/15 sm:mt-16 sm:grid-cols-2 lg:grid-cols-4">
              {PILLARS.map((pillar, index) => (
                <motion.article
                  key={pillar.index}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: "some" }}
                  transition={{
                    duration: 0.55,
                    delay: index * 0.06,
                    ease: EASE_EDITORIAL,
                  }}
                  className={[
                    "flex flex-col justify-between py-9 sm:px-6 lg:px-7 lg:py-11",
                    index > 0 ? "border-t border-[#141413]/15" : "",
                    index === 1 ? "sm:border-t-0" : "",
                    index % 2 === 1 ? "sm:border-l sm:border-[#141413]/15" : "",
                    index >= 2 ? "lg:border-t-0 lg:border-l lg:border-[#141413]/15" : "",
                    index === 0 ? "sm:pl-0" : "",
                    index === 2 ? "sm:pl-0 lg:pl-7" : "",
                    index === 3 ? "lg:pr-0" : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                >
                  <div>
                    <div className="flex items-baseline justify-between gap-4">
                      <span
                        className="text-[36px] leading-none text-[#8B7355]"
                        style={DISPLAY_FONT}
                      >
                        {pillar.roman}
                      </span>
                      <span
                        className="text-[11px] tracking-[0.06em] text-[#6B6760]"
                        style={MONO_FONT}
                      >
                        [{pillar.index}]
                      </span>
                    </div>

                    <div className="mt-7 h-px w-8 bg-[#8B7355]/55" />

                    <h3
                      className="mt-5 text-[25px] font-normal leading-[1.16] tracking-[-0.01em] text-[#141413]"
                      style={DISPLAY_FONT}
                    >
                      {pillar.title}
                    </h3>
                    <p
                      className="mt-1.5 text-[11px] tracking-[0.04em] text-[#6B6760]"
                      style={MONO_FONT}
                    >
                      {pillar.subtitle}
                    </p>
                    <p className="mt-5 text-[14px] leading-[1.7] text-[#4E4A44]">
                      {pillar.description}
                    </p>
                  </div>
                </motion.article>
              ))}
            </div>
          </section>

          {/* Architectural Dark Band — Enfoque / Method */}
          <section
            id="enfoque"
            aria-labelledby="enfoque-heading"
            className="bg-[#141413] text-[#F2EFE9]"
          >
            <div className="mx-auto max-w-[1280px] px-5 py-20 sm:px-8 sm:py-28 lg:px-12">
              <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: "some" }}
                  transition={{ duration: 0.6, ease: EASE_EDITORIAL }}
                  className="lg:col-span-5"
                >
                  <p
                    className="text-[11px] tracking-[0.08em] text-[#C4AE91]"
                    style={MONO_FONT}
                  >
                    02 / Enfoque de trabajo
                  </p>
                  <h2
                    id="enfoque-heading"
                    className="mt-4 text-[clamp(2.15rem,3.9vw,3.55rem)] font-normal leading-[1.06] tracking-[-0.015em] text-[#F2EFE9]"
                    style={DISPLAY_FONT}
                  >
                    Rigor silencioso antes de cada paso formal
                  </h2>
                  <p className="mt-6 max-w-[40ch] text-[15px] leading-[1.7] text-[#F2EFE9]/75">
                    Una buena estrategia jurídica no se construye con ruido,
                    sino con lectura precisa, orden documental y criterio
                    compartido con quien toma la decisión.
                  </p>

                  <div className="mt-10 border-t border-[#F2EFE9]/15 pt-5 text-[12px] text-[#F2EFE9]/65">
                    <p>Reuniones presenciales y virtuales previa coordinación.</p>
                    <p className="mt-1.5 text-[#C4AE91]" style={MONO_FONT}>
                      Urb. Neptuno · Santiago de Surco
                    </p>
                  </div>
                </motion.div>

                <div className="divide-y divide-[#F2EFE9]/15 border-t border-b border-[#F2EFE9]/15 lg:col-span-7">
                  {METHOD_STAGES.map((stage, index) => (
                    <motion.div
                      key={stage.index}
                      initial={{ opacity: 0, y: 14 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: "some" }}
                      transition={{
                        duration: 0.55,
                        delay: index * 0.08,
                        ease: EASE_EDITORIAL,
                      }}
                      className="grid grid-cols-1 gap-3 py-8 sm:grid-cols-12 sm:gap-6 sm:py-9"
                    >
                      <div className="sm:col-span-2">
                        <span
                          className="text-[12px] tracking-[0.08em] text-[#C4AE91]"
                          style={MONO_FONT}
                        >
                          {stage.index}
                        </span>
                      </div>
                      <div className="sm:col-span-10">
                        <h3
                          className="text-[26px] font-normal leading-[1.15] text-[#F2EFE9] sm:text-[28px]"
                          style={DISPLAY_FONT}
                        >
                          {stage.title}
                        </h3>
                        <p className="mt-3 max-w-[56ch] text-[14px] leading-[1.7] text-[#F2EFE9]/74 sm:text-[15px]">
                          {stage.detail}
                        </p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* 4. Interactive Confidential Consultation Brief Builder */}
          <section
            id="consulta"
            aria-labelledby="consulta-heading"
            className="mx-auto max-w-[1280px] px-5 py-20 sm:px-8 sm:py-28 lg:px-12"
          >
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ duration: 0.6, ease: EASE_EDITORIAL }}
              className="flex flex-col gap-5 border-b border-[#141413]/15 pb-8 lg:flex-row lg:items-end lg:justify-between"
            >
              <div className="max-w-[660px]">
                <p
                  className="text-[11px] tracking-[0.08em] text-[#6B6760]"
                  style={MONO_FONT}
                >
                  03 / Consulta confidencial
                </p>
                <h2
                  id="consulta-heading"
                  className="mt-3 text-[clamp(2.1rem,3.9vw,3.55rem)] font-normal leading-[1.06] tracking-[-0.015em] text-[#141413]"
                  style={DISPLAY_FONT}
                >
                  Organice un borrador reservado antes de contactarnos
                </h2>
              </div>

              <p className="max-w-[40ch] text-[14px] leading-[1.65] text-[#6B6760]">
                Seleccione el tipo de consulta para armar una ficha clara y
                copiarla hacia su correo. Esta herramienta funciona como muestra
                local: no envía ni almacena datos automáticamente.
              </p>
            </motion.div>

            <div className="mt-12 grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start lg:gap-12">
              {/* Left: Structured Controls */}
              <div className="space-y-9 lg:col-span-7">
                {/* Profile */}
                <fieldset>
                  <div className="flex items-baseline justify-between gap-4">
                    <legend className="text-[13px] font-medium text-[#141413]">
                      Perfil de consulta
                    </legend>
                    <span
                      className="text-[11px] text-[#6B6760]"
                      style={MONO_FONT}
                    >
                      Paso 01
                    </span>
                  </div>
                  <div className="mt-3.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {CLIENT_PROFILES.map((item) => {
                      const active = profile === item.value;
                      return (
                        <button
                          key={item.value}
                          type="button"
                          onClick={() => setProfile(item.value)}
                          aria-pressed={active}
                          className={`flex min-h-[76px] flex-col items-start justify-between border p-4 text-left transition-colors duration-200 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#8B7355] ${
                            active
                              ? "border-[#141413] bg-[#141413] text-[#F2EFE9]"
                              : "border-[#141413]/18 bg-[#F8F6F1]/70 text-[#141413] hover:border-[#8B7355]"
                          }`}
                        >
                          <span className="flex w-full items-center justify-between gap-2 text-[15px] font-medium">
                            <span>{item.value}</span>
                            {active && (
                              <Check className="h-4 w-4 shrink-0 text-[#C4AE91]" />
                            )}
                          </span>
                          <span
                            className={`mt-1.5 text-[12px] leading-[1.45] ${
                              active ? "text-[#F2EFE9]/72" : "text-[#6B6760]"
                            }`}
                          >
                            {item.caption}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                {/* Matter Focus */}
                <fieldset>
                  <div className="flex items-baseline justify-between gap-4">
                    <legend className="text-[13px] font-medium text-[#141413]">
                      Materia principal
                    </legend>
                    <span
                      className="text-[11px] text-[#6B6760]"
                      style={MONO_FONT}
                    >
                      Paso 02
                    </span>
                  </div>
                  <div className="mt-3.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {MATTERS.map((item) => {
                      const active = matter === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setMatter(item.id)}
                          aria-pressed={active}
                          className={`group flex min-h-[104px] flex-col items-start justify-between border p-4 text-left transition-colors duration-200 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#8B7355] ${
                            active
                              ? "border-[#8B7355] bg-[#ECE6DC] text-[#141413]"
                              : "border-[#141413]/18 bg-[#F8F6F1]/70 text-[#141413] hover:border-[#141413]/40"
                          }`}
                        >
                          <div className="flex w-full items-center justify-between gap-2">
                            <span
                              className={`text-[11px] tracking-[0.06em] ${
                                active ? "text-[#5E4C36]" : "text-[#6B6760]"
                              }`}
                              style={MONO_FONT}
                            >
                              {item.code}
                            </span>
                            <span
                              className={`h-2 w-2 border transition-colors ${
                                active
                                  ? "border-[#141413] bg-[#141413]"
                                  : "border-[#141413]/30 bg-transparent"
                              }`}
                            />
                          </div>
                          <div className="mt-3">
                            <p className="text-[15px] font-medium leading-snug text-[#141413]">
                              {item.id}
                            </p>
                            <p className="mt-1 text-[12px] leading-[1.45] text-[#5C5750]">
                              {item.summary}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                {/* Urgency */}
                <fieldset>
                  <div className="flex items-baseline justify-between gap-4">
                    <legend className="text-[13px] font-medium text-[#141413]">
                      Urgencia estimada
                    </legend>
                    <span
                      className="text-[11px] text-[#6B6760]"
                      style={MONO_FONT}
                    >
                      Paso 03
                    </span>
                  </div>
                  <div className="mt-3.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {URGENCY_OPTIONS.map((item) => {
                      const active = urgency === item.value;
                      return (
                        <button
                          key={item.value}
                          type="button"
                          onClick={() => setUrgency(item.value)}
                          aria-pressed={active}
                          className={`flex min-h-[72px] flex-col items-start justify-between border p-4 text-left transition-colors duration-200 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#8B7355] ${
                            active
                              ? "border-[#141413] bg-[#141413] text-[#F2EFE9]"
                              : "border-[#141413]/18 bg-[#F8F6F1]/70 text-[#141413] hover:border-[#8B7355]"
                          }`}
                        >
                          <span className="flex w-full items-center justify-between gap-2 text-[15px] font-medium">
                            <span>{item.value}</span>
                            {active && (
                              <Check className="h-4 w-4 shrink-0 text-[#C4AE91]" />
                            )}
                          </span>
                          <span
                            className={`mt-1 text-[12px] leading-[1.45] ${
                              active ? "text-[#F2EFE9]/72" : "text-[#6B6760]"
                            }`}
                          >
                            {item.caption}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                {/* Optional Name & Brief Context */}
                <div className="grid grid-cols-1 gap-6 border-t border-[#141413]/12 pt-7">
                  <div>
                    <label
                      htmlFor={nameInputId}
                      className="flex items-baseline justify-between gap-2 text-[13px] font-medium text-[#141413]"
                    >
                      <span>Nombre o razón social</span>
                      <span
                        className="text-[11px] font-normal text-[#6B6760]"
                        style={MONO_FONT}
                      >
                        Opcional
                      </span>
                    </label>
                    <input
                      id={nameInputId}
                      type="text"
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      placeholder={
                        profile === "Empresa"
                          ? "Ej. Representante de empresa o razón social"
                          : "Ej. Nombre y apellido"
                      }
                      maxLength={100}
                      className="mt-2.5 h-12 w-full border border-[#141413]/20 bg-[#F8F6F1] px-4 text-[14px] text-[#141413] placeholder:text-[#6B6760]/70 transition-colors focus:border-[#141413] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor={contextInputId}
                      className="flex items-baseline justify-between gap-2 text-[13px] font-medium text-[#141413]"
                    >
                      <span>Contexto breve</span>
                      <span
                        className="text-[11px] font-normal text-[#6B6760]"
                        style={MONO_FONT}
                      >
                        Opcional
                      </span>
                    </label>
                    <textarea
                      id={contextInputId}
                      rows={3}
                      value={contextNote}
                      onChange={(e) => setContextNote(e.target.value)}
                      placeholder="Indique únicamente el marco general del asunto. No incluya documentos ni datos sensibles en esta vista previa."
                      maxLength={420}
                      className="mt-2.5 w-full resize-none border border-[#141413]/20 bg-[#F8F6F1] p-4 text-[14px] leading-[1.6] text-[#141413] placeholder:text-[#6B6760]/70 transition-colors focus:border-[#141413] focus:outline-none"
                    />
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#6B6760]">
                      <span>Resguardo local: solo visible en su pantalla.</span>
                      <span style={MONO_FONT}>{contextNote.length}/420</span>
                    </div>
                  </div>
                </div>

                {hasCustomInput && (
                  <div>
                    <button
                      type="button"
                      onClick={handleResetBrief}
                      className="inline-flex min-h-[40px] items-center gap-2 border-b border-[#141413]/25 pb-1 text-[13px] text-[#4E4A44] transition-colors hover:border-[#141413] hover:text-[#141413]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Restablecer ficha</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Right: Confidential Dossier Preview */}
              <aside
                aria-label="Vista previa de dossier confidencial"
                className="lg:sticky lg:top-24 lg:col-span-5"
              >
                <div className="border border-[#141413]/18 border-t-2 border-t-[#141413] bg-[#F9F7F3] p-6 sm:p-8">
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#141413]/12 pb-5">
                    <div>
                      <p
                        className="text-[11px] tracking-[0.06em] text-[#6B6760]"
                        style={MONO_FONT}
                      >
                        Dossier preliminar
                      </p>
                      <h3
                        className="mt-1 text-[28px] font-normal leading-none text-[#141413]"
                        style={DISPLAY_FONT}
                      >
                        {REFERENCE_CODE}
                      </h3>
                    </div>

                    <span
                      className="inline-flex items-center gap-1.5 border border-[#8B7355]/45 bg-[#ECE6DC]/65 px-2.5 py-1 text-[11px] text-[#5E4C36]"
                      style={MONO_FONT}
                    >
                      <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                      <span>Vista demo</span>
                    </span>
                  </div>

                  <dl className="mt-5 divide-y divide-[#141413]/10 text-[13px]">
                    <div className="flex items-baseline justify-between gap-4 py-3">
                      <dt className="text-[#6B6760]">Perfil</dt>
                      <dd className="text-right font-medium text-[#141413]">
                        {profile}
                      </dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-4 py-3">
                      <dt className="text-[#6B6760]">Materia</dt>
                      <dd className="text-right font-medium text-[#141413]">
                        {matter}
                      </dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-4 py-3">
                      <dt className="text-[#6B6760]">Horizonte</dt>
                      <dd className="text-right font-medium text-[#141413]">
                        {urgency}
                      </dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-4 py-3">
                      <dt className="text-[#6B6760]">Remitente</dt>
                      <dd className="max-w-[60%] break-words text-right text-[#141413]">
                        {trimmedName || "Por confirmar"}
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-4 border-t border-[#141413]/12 pt-4">
                    <p
                      className="text-[11px] tracking-[0.04em] text-[#6B6760]"
                      style={MONO_FONT}
                    >
                      Contexto registrado
                    </p>
                    <p className="mt-2 break-words text-[13px] leading-[1.65] text-[#3F3B36]">
                      {trimmedContext ||
                        "Sin resumen preliminar. Los detalles podrán exponerse directamente durante la primera conversación reservada."}
                    </p>
                  </div>

                  <div className="mt-5 border-t border-[#141413]/12 pt-4">
                    <p
                      className="text-[11px] tracking-[0.04em] text-[#6B6760]"
                      style={MONO_FONT}
                    >
                      Puntos útiles para su reunión ({activeMatter.code})
                    </p>
                    <ul className="mt-2.5 space-y-2 text-[12.5px] leading-[1.55] text-[#4E4A44]">
                      {activeMatter.checklist.map((point, idx) => (
                        <li key={point} className="flex gap-2.5">
                          <span
                            className="shrink-0 text-[11px] text-[#8B7355]"
                            style={MONO_FONT}
                          >
                            0{idx + 1}
                          </span>
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-7 space-y-2.5">
                    <button
                      type="button"
                      onClick={handleCopySummary}
                      className="flex min-h-[46px] w-full items-center justify-center gap-2 bg-[#141413] px-4 py-3 text-[13.5px] font-medium text-[#F2EFE9] transition-colors duration-200 hover:bg-[#5E4C36] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8B7355]"
                    >
                      {copyStatus === "copied" ? (
                        <>
                          <Check className="h-4 w-4 text-[#C4AE91]" />
                          <span>Resumen confidencial copiado</span>
                        </>
                      ) : copyStatus === "error" ? (
                        <>
                          <Copy className="h-4 w-4" />
                          <span>No se pudo copiar automáticamente</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4" />
                          <span>Copiar resumen confidencial</span>
                        </>
                      )}
                    </button>

                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      <a
                        href={mailtoHref}
                        className="flex min-h-[44px] items-center justify-center gap-2 border border-[#141413]/22 bg-transparent px-3 py-2.5 text-[13px] text-[#141413] transition-colors hover:border-[#141413] hover:bg-[#ECE6DC]/60"
                      >
                        <Mail className="h-3.5 w-3.5 shrink-0 text-[#8B7355]" />
                        <span>Abrir en correo</span>
                      </a>

                      <a
                        href={STUDIO_PHONE_HREF}
                        className="flex min-h-[44px] items-center justify-center gap-2 border border-[#141413]/22 bg-transparent px-3 py-2.5 text-[13px] text-[#141413] transition-colors hover:border-[#141413] hover:bg-[#ECE6DC]/60"
                      >
                        <Phone className="h-3.5 w-3.5 shrink-0 text-[#8B7355]" />
                        <span>Llamar al estudio</span>
                      </a>
                    </div>
                  </div>

                  <p className="mt-5 border-t border-[#141413]/10 pt-4 text-[11.5px] leading-[1.55] text-[#6B6760]">
                    <span className="font-medium text-[#141413]">
                      Modo demostración:
                    </span>{" "}
                    ningún dato se envía ni se registra automáticamente. Para
                    iniciar una consulta real, copie el resumen o use los datos
                    directos de recepción:{" "}
                    <span className="break-all" style={MONO_FONT}>
                      {STUDIO_EMAIL}
                    </span>
                    .
                  </p>
                </div>
              </aside>
            </div>
          </section>

          {/* 5. Refined contact block */}
          <section
            id="contacto"
            aria-labelledby="contacto-heading"
            className="border-t border-[#141413]/15 bg-[#EAE5DC]/60"
          >
            <div className="mx-auto max-w-[1280px] px-5 py-16 sm:px-8 sm:py-24 lg:px-12">
              <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                <div>
                  <p
                    className="text-[11px] tracking-[0.08em] text-[#6B6760]"
                    style={MONO_FONT}
                  >
                    04 / Contacto directo
                  </p>
                  <h2
                    id="contacto-heading"
                    className="mt-3 text-[clamp(2rem,3.6vw,3.1rem)] font-normal leading-[1.08] tracking-[-0.015em] text-[#141413]"
                    style={DISPLAY_FONT}
                  >
                    Coordinación en Santiago de Surco
                  </h2>
                </div>
                <p className="text-[13px] text-[#6B6760]">
                  Atención confidencial previa cita.
                </p>
              </div>

              <div className="mt-10 grid grid-cols-1 divide-y divide-[#141413]/15 border-t border-b border-[#141413]/15 md:grid-cols-3 md:divide-x md:divide-y-0">
                <div className="py-7 md:pr-8">
                  <p
                    className="text-[11px] tracking-[0.06em] text-[#6B6760]"
                    style={MONO_FONT}
                  >
                    Dirección
                  </p>
                  <p className="mt-3 text-[15px] leading-[1.6] text-[#141413]">
                    {STUDIO_ADDRESS_SHORT}
                  </p>
                  <p className="mt-1 text-[13px] text-[#6B6760]">Lima, Perú</p>
                </div>

                <div className="py-7 md:px-8">
                  <p
                    className="text-[11px] tracking-[0.06em] text-[#6B6760]"
                    style={MONO_FONT}
                  >
                    Teléfono
                  </p>
                  <a
                    href={STUDIO_PHONE_HREF}
                    className="mt-3 inline-flex items-center gap-2 text-[19px] text-[#141413] transition-colors hover:text-[#5E4C36]"
                    style={MONO_FONT}
                  >
                    <span>{STUDIO_PHONE_DISPLAY}</span>
                  </a>
                  <p className="mt-1.5 text-[13px] text-[#6B6760]">
                    Coordinación directa con recepción
                  </p>
                </div>

                <div className="py-7 md:pl-8">
                  <p
                    className="text-[11px] tracking-[0.06em] text-[#6B6760]"
                    style={MONO_FONT}
                  >
                    Correo institucional
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-2.5">
                    <a
                      href={`mailto:${STUDIO_EMAIL}`}
                      className="break-all text-[15px] font-medium text-[#141413] underline decoration-[#8B7355]/55 underline-offset-4 transition-colors hover:text-[#5E4C36]"
                    >
                      {STUDIO_EMAIL}
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      aria-label="Copiar correo institucional"
                      className="inline-flex h-8 w-8 shrink-0 items-center justify-center border border-[#141413]/20 text-[#141413] transition-colors hover:border-[#141413] hover:bg-[#141413] hover:text-[#F2EFE9]"
                    >
                      {emailCopied ? (
                        <Check className="h-3.5 w-3.5" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                  <a
                    href={STUDIO_WEBSITE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center gap-1 text-[12.5px] text-[#6B6760] transition-colors hover:text-[#141413]"
                  >
                    <span>estudiocaillaux.com</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            </div>
          </section>
        </main>

        {/* Footer with clearance for ProposalFloatingBar */}
        <footer className="border-t border-[#141413]/15 bg-[#F2EFE9] pb-24">
          <div className="mx-auto max-w-[1280px] px-5 pt-10 sm:px-8 lg:px-12">
            <div className="flex flex-col gap-6 pb-8 md:flex-row md:items-center md:justify-between">
              <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <span
                  className="text-[24px] leading-none text-[#141413]"
                  style={DISPLAY_FONT}
                >
                  {STUDIO_NAME}
                </span>
                <span className="text-[12px] text-[#6B6760]">
                  Santiago de Surco · Lima
                </span>
              </div>

              <nav
                aria-label="Enlaces del pie de página"
                className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px] text-[#4E4A44]"
              >
                {NAV_ITEMS.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    className="transition-colors hover:text-[#141413]"
                  >
                    {item.label}
                  </a>
                ))}
              </nav>
            </div>

            <div className="border-t border-[#141413]/12 pt-5">
              <p className="text-[12px] leading-[1.65] text-[#6B6760]">
                Muestra web inicial preparada para Estudio Caillaux (Santiago de
                Surco) · ¿Deseas la versión completa con mayor diseño,
                animaciones e impacto? Escribe a{" "}
                <a
                  href={`mailto:${PORTFOLIO_CONTACT_EMAIL}`}
                  className="break-all text-[#141413] underline decoration-[#8B7355]/60 underline-offset-4 transition-colors hover:text-[#5E4C36]"
                >
                  {PORTFOLIO_CONTACT_EMAIL}
                </a>
              </p>
            </div>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}
