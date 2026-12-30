"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Clock,
  Copy,
  Globe,
  Home,
  Lock,
  Mail,
  MapPin,
  Menu,
  Phone,
  ShieldCheck,
  Video,
  X,
} from "lucide-react";

type RecipientId = "mi" | "familiar";
type ModalityId = "san-borja" | "virtual" | "mala";
type FocusAreaId =
  | "adicciones"
  | "dbt"
  | "alimentaria"
  | "ansiedad"
  | "abierta";

interface ModalityOption {
  id: ModalityId;
  shortLabel: string;
  label: string;
  heroPill: string;
  index: string;
  subtitle: string;
  detail: string;
  meta: string;
}

interface ProgramItem {
  id: Exclude<FocusAreaId, "abierta">;
  index: string;
  tag: string;
  title: string;
  summary: string;
  supportNote: string;
  modalities: string;
}

interface FocusOption {
  id: FocusAreaId;
  label: string;
  description: string;
  messagePhrase: string;
}

interface OrientationSummary {
  title: string;
  nextStep: string;
  modalityNote: string | null;
  subject: string;
  message: string;
  mailtoHref: string;
}

const REFERENCE_CODE = "LIB-SB-401";
const PHONE_DISPLAY = "+51 948 600 525";
const PHONE_HREF = "tel:+51948600525";
const EMAIL_ADDRESS = "informes@libbera.com.pe";
const ADDRESS_FULL = "Jr. Gozzoli Norte 654 - 101, San Borja, Lima";
const ORIGINAL_SITE = "https://libbera.com.pe";
const CONTACT_PROPOSAL_EMAIL = "gatodurmiendo1342@gmail.com";

const DISPLAY_FONT = {
  fontFamily: "var(--font-fraunces), Georgia, serif",
  fontVariationSettings: '"SOFT" 70, "WONK" 0',
} as const;

const BODY_FONT = {
  fontFamily: "var(--font-dm-sans), sans-serif",
} as const;

const MONO_FONT = {
  fontFamily: "var(--font-mono), monospace",
} as const;

const CALM_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const NAV_LINKS = [
  { label: "Programas", href: "#programas" },
  { label: "Orientación", href: "#orientacion" },
  { label: "Contacto", href: "#contacto" },
] as const;

const MODALITIES: readonly ModalityOption[] = [
  {
    id: "san-borja",
    index: "01",
    heroPill: "Presencial · San Borja",
    shortLabel: "Presencial en San Borja",
    label: "Presencial en San Borja",
    subtitle: "Consultorios privados en Lima",
    detail:
      "Encuentros individuales y coordinación familiar en un ambiente tranquilo y reservado, con disponibilidad los 365 días del año.",
    meta: "Jr. Gozzoli Norte 654 - 101",
  },
  {
    id: "virtual",
    index: "02",
    heroPill: "Sesión Virtual",
    shortLabel: "Virtual",
    label: "Sesión virtual",
    subtitle: "Acompañamiento en línea confidencial",
    detail:
      "Pensado para quienes prefieren conectarse desde casa, otra ciudad o el exterior, manteniendo cercanía, continuidad y privacidad.",
    meta: "Disponible los 365 días del año",
  },
  {
    id: "mala",
    index: "03",
    heroPill: "Sede Mala · Internamiento",
    shortLabel: "Evaluación internamiento Mala",
    label: "Evaluación internamiento Mala",
    subtitle: "Modalidad residencial con coordinación previa",
    detail:
      "Cuando una situación requiere contención residencial en adicciones, el equipo de San Borja guía la evaluación inicial junto a la familia.",
    meta: "Coordinación previa vía San Borja",
  },
] as const;

const PROGRAMS: readonly ProgramItem[] = [
  {
    id: "adicciones",
    index: "01",
    tag: "Ambulatorio e internamiento",
    title: "Adicciones",
    summary:
      "Acompañamiento respetuoso frente a conductas de dependencia con o sin sustancia. Se evalúa de forma serena si resulta más conveniente un seguimiento ambulatorio o una coordinación residencial en sede Mala.",
    supportNote: "Orientación para la persona y su entorno cercano.",
    modalities: "San Borja · Virtual · Sede Mala",
  },
  {
    id: "dbt",
    index: "02",
    tag: "Regulación emocional · Borderline",
    title: "Terapia dialéctico-conductual (DBT)",
    summary:
      "Espacio estructurado para fortalecer la regulación emocional, la tolerancia al malestar y el cuidado de los vínculos. Brinda herramientas claras en procesos relacionados con personalidad borderline.",
    supportNote: "Trabajo gradual enfocado en estabilidad y autonomía.",
    modalities: "San Borja · Virtual",
  },
  {
    id: "alimentaria",
    index: "03",
    tag: "Anorexia y bulimia",
    title: "Trastornos de conducta alimentaria",
    summary:
      "Atención cuidadosa y libre de juicios para acompañar dificultades en la relación con la alimentación y la propia imagen, incluyendo procesos vinculados a anorexia y bulimia.",
    supportNote: "Ritmo respetuoso e integración familiar cuando aporta calma.",
    modalities: "San Borja · Virtual",
  },
  {
    id: "ansiedad",
    index: "04",
    tag: "Acompañamiento clínico",
    title: "Ansiedad, TOC y ataques de pánico",
    summary:
      "Sesiones calmadas para comprender la ansiedad persistente, los pensamientos repetitivos del TOC o los episodios de pánico, construyendo recursos cotidianos con acompañamiento cercano.",
    supportNote: "Orientación paso a paso, sin apuros ni etiquetas rígidas.",
    modalities: "San Borja · Virtual",
  },
] as const;

const FOCUS_OPTIONS: readonly FocusOption[] = [
  {
    id: "adicciones",
    label: "Adicciones",
    description: "Seguimiento ambulatorio o evaluación de internamiento en Mala.",
    messagePhrase: "el programa de adicciones",
  },
  {
    id: "dbt",
    label: "Terapia dialéctico-conductual (DBT)",
    description: "Regulación emocional y procesos borderline.",
    messagePhrase: "terapia dialéctico-conductual (DBT)",
  },
  {
    id: "alimentaria",
    label: "Trastornos de conducta alimentaria",
    description: "Anorexia, bulimia o dificultades con la alimentación.",
    messagePhrase: "acompañamiento en conducta alimentaria",
  },
  {
    id: "ansiedad",
    label: "Ansiedad, TOC o ataques de pánico",
    description: "Manejo de ansiedad persistente, compulsiones o pánico.",
    messagePhrase: "orientación en ansiedad, TOC o ataques de pánico",
  },
  {
    id: "abierta",
    label: "Aún prefiero no definirlo",
    description: "Solo quiero conversar y recibir orientación inicial.",
    messagePhrase: "una primera conversación de orientación general",
  },
] as const;

const RECIPIENTS: readonly {
  id: RecipientId;
  label: string;
  helper: string;
}[] = [
  {
    id: "mi",
    label: "Para mí",
    helper: "Busco un espacio privado para iniciar acompañamiento a mi ritmo.",
  },
  {
    id: "familiar",
    label: "Para un familiar",
    helper:
      "Deseo orientarme primero para saber cómo acompañar a un ser querido.",
  },
] as const;

const REASSURANCE_ITEMS = [
  {
    icon: Lock,
    title: "Reserva desde el primer contacto",
    description:
      "Tus inquietudes se reciben con discreción. No necesitas compartir detalles sensibles en esta página ni llenar formularios extensos.",
  },
  {
    icon: Clock,
    title: "Disponibilidad los 365 días",
    description:
      "El equipo atiende consultas presenciales y virtuales todos los días del año para que puedas dar el paso cuando lo necesites.",
  },
  {
    icon: ShieldCheck,
    title: "Tres caminos claramente separados",
    description:
      "Atención ambulatoria en San Borja, sesiones virtuales en línea y evaluación previa para internamiento residencial en sede Mala.",
  },
] as const;

function buildOrientationSummary(
  recipient: RecipientId,
  modality: ModalityId,
  focusArea: FocusAreaId
): OrientationSummary {
  const focus =
    FOCUS_OPTIONS.find((item) => item.id === focusArea) ?? FOCUS_OPTIONS[4];
  const modalityOption =
    MODALITIES.find((item) => item.id === modality) ?? MODALITIES[0];

  const recipientText =
    recipient === "mi" ? "para mí" : "para un familiar";

  const modalityText =
    modality === "san-borja"
      ? "de forma presencial en San Borja"
      : modality === "virtual"
        ? "en modalidad virtual"
        : "para evaluar la alternativa residencial en sede Mala";

  const nextStep =
    modality === "mala"
      ? "El equipo de San Borja coordinará una conversación previa confidencial para resolver dudas y revisar si la modalidad residencial en Mala es adecuada."
      : modality === "virtual"
        ? "Recibirás indicaciones claras para coordinar una primera sesión en línea en el horario que te resulte más tranquilo."
        : "Coordinarán contigo una primera cita en Jr. Gozzoli Norte 654 - 101, San Borja, sin compromisos apresurados.";

  const modalityNote =
    modality === "mala" &&
    focusArea !== "adicciones" &&
    focusArea !== "abierta"
      ? "Nota orientativa: el internamiento en sede Mala se orienta principalmente a programas de adicciones. Para esta área, el equipo puede proponerte iniciar de forma ambulatoria en San Borja o en línea."
      : null;

  const title =
    recipient === "mi"
      ? "Primer paso pensado para tu ritmo"
      : "Orientación inicial para acompañar en familia";

  const message = `Hola, equipo de Libbera. Les escribo para solicitar orientación confidencial ${recipientText}, ${modalityText}, respecto a ${focus.messagePhrase}. Agradezco que me indiquen disponibilidad y cómo coordinar una primera conversación. (Ref.: ${REFERENCE_CODE})`;

  const subject = `Orientación confidencial · ${modalityOption.shortLabel} (${REFERENCE_CODE})`;
  const mailtoHref = `mailto:${EMAIL_ADDRESS}?subject=${encodeURIComponent(
    subject
  )}&body=${encodeURIComponent(message)}`;

  return {
    title,
    nextStep,
    modalityNote,
    subject,
    message,
    mailtoHref,
  };
}

function ModalityIcon({
  id,
  className,
}: {
  id: ModalityId;
  className?: string;
}) {
  if (id === "san-borja") {
    return <MapPin className={className} aria-hidden="true" />;
  }
  if (id === "virtual") {
    return <Video className={className} aria-hidden="true" />;
  }
  return <Home className={className} aria-hidden="true" />;
}

export function LibberaPsicologiaProposal() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [recipient, setRecipient] = useState<RecipientId>("mi");
  const [modality, setModality] = useState<ModalityId>("san-borja");
  const [focusArea, setFocusArea] = useState<FocusAreaId>("ansiedad");
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">(
    "idle"
  );

  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileMenuOpen]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const orientation = useMemo(
    () => buildOrientationSummary(recipient, modality, focusArea),
    [recipient, modality, focusArea]
  );

  const selectedModality =
    MODALITIES.find((item) => item.id === modality) ?? MODALITIES[0];
  const selectedFocus =
    FOCUS_OPTIONS.find((item) => item.id === focusArea) ?? FOCUS_OPTIONS[4];

  function scrollToOrientation() {
    const target = document.getElementById("orientacion");
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function handleSelectHeroModality(id: ModalityId) {
    setModality(id);
    setCopyState("idle");
    scrollToOrientation();
  }

  function handleSelectProgram(id: Exclude<FocusAreaId, "abierta">) {
    setFocusArea(id);
    setCopyState("idle");
    scrollToOrientation();
  }

  function handleCopyMessage() {
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }

    if (
      typeof navigator !== "undefined" &&
      navigator.clipboard &&
      typeof navigator.clipboard.writeText === "function"
    ) {
      navigator.clipboard
        .writeText(orientation.message)
        .then(() => {
          setCopyState("copied");
          copyTimerRef.current = window.setTimeout(() => {
            setCopyState("idle");
          }, 2600);
        })
        .catch(() => {
          setCopyState("error");
          copyTimerRef.current = window.setTimeout(() => {
            setCopyState("idle");
          }, 3200);
        });
      return;
    }

    setCopyState("error");
    copyTimerRef.current = window.setTimeout(() => {
      setCopyState("idle");
    }, 3200);
  }

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="min-h-screen w-full overflow-x-clip bg-[#F5F3EE] text-[#2A2E2A] selection:bg-[#5A6E5E] selection:text-[#F5F3EE]"
        style={BODY_FONT}
      >
        {/* Sticky ultra-calm minimal navbar */}
        <header
          className={`sticky top-0 z-40 w-full transition-colors duration-300 ${
            scrolled
              ? "border-b border-[#2A2E2A]/10 bg-[#F5F3EE]/92 backdrop-blur-md"
              : "border-b border-transparent bg-[#F5F3EE]/85 backdrop-blur-sm"
          }`}
        >
          <div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between px-5 sm:px-8">
            <a
              href="#inicio"
              className="group flex items-baseline gap-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5A6E5E]/40 rounded-sm"
              aria-label="Libbera Centro Psicológico — Inicio"
            >
              <span
                className="text-[1.6rem] leading-none font-normal tracking-[-0.025em] text-[#2A2E2A]"
                style={DISPLAY_FONT}
              >
                Libbera
              </span>
              <span
                className="hidden h-1.5 w-1.5 rounded-full bg-[#B88E78] sm:inline-block"
                aria-hidden="true"
              />
              <span
                className="hidden text-[11px] uppercase tracking-[0.16em] text-[#5E655D] sm:inline-block"
                style={MONO_FONT}
              >
                Centro Psicológico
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
                  className="text-[14px] font-normal text-[#4F564E] transition-colors duration-200 hover:text-[#2A2E2A] focus:outline-none focus-visible:underline underline-offset-4"
                >
                  {link.label}
                </a>
              ))}
            </nav>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#2A2E2A]/12 bg-[#FAF9F5] text-[#2A2E2A] transition-colors hover:border-[#5A6E5E]/40 hover:bg-[#E8EDE8] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5A6E5E]/40 md:hidden"
              aria-expanded={mobileMenuOpen}
              aria-controls="libbera-mobile-nav"
              aria-label={
                mobileMenuOpen ? "Cerrar menú de navegación" : "Abrir menú de navegación"
              }
            >
              {mobileMenuOpen ? (
                <X className="h-4.5 w-4.5" aria-hidden="true" />
              ) : (
                <Menu className="h-4.5 w-4.5" aria-hidden="true" />
              )}
            </button>
          </div>

          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.nav
                id="libbera-mobile-nav"
                aria-label="Navegación móvil"
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.24, ease: CALM_EASE }}
                className="border-t border-[#2A2E2A]/10 bg-[#FAF9F5] px-5 pb-6 pt-4 md:hidden"
              >
                <div className="flex flex-col divide-y divide-[#2A2E2A]/8">
                  {NAV_LINKS.map((link) => (
                    <a
                      key={link.href}
                      href={link.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex min-h-[48px] items-center justify-between py-2 text-[16px] text-[#2A2E2A] transition-colors hover:text-[#5A6E5E]"
                    >
                      <span>{link.label}</span>
                      <ArrowRight
                        className="h-4 w-4 text-[#5E655D]"
                        aria-hidden="true"
                      />
                    </a>
                  ))}
                </div>
                <div className="mt-5 flex flex-col gap-2.5 border-t border-[#2A2E2A]/8 pt-4">
                  <a
                    href={PHONE_HREF}
                    onClick={() => setMobileMenuOpen(false)}
                    className="inline-flex min-h-[44px] items-center gap-2 text-[14px] text-[#4F564E]"
                  >
                    <Phone
                      className="h-4 w-4 text-[#5A6E5E]"
                      aria-hidden="true"
                    />
                    <span>{PHONE_DISPLAY}</span>
                  </a>
                  <p
                    className="text-[11px] uppercase tracking-[0.14em] text-[#5E655D]"
                    style={MONO_FONT}
                  >
                    San Borja · Virtual · 365 días
                  </p>
                </div>
              </motion.nav>
            )}
          </AnimatePresence>
        </header>

        {/* Quiet sunlit hero */}
        <section
          id="inicio"
          className="mx-auto max-w-6xl px-5 pb-14 pt-8 sm:px-8 sm:pb-20 sm:pt-12 lg:pb-24 lg:pt-16"
        >
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: CALM_EASE }}
              className="lg:col-span-6"
            >
              <div className="inline-flex items-center gap-2.5">
                <span
                  className="h-1.5 w-1.5 rounded-full bg-[#5A6E5E]"
                  aria-hidden="true"
                />
                <p
                  className="text-[11px] uppercase tracking-[0.16em] text-[#5A6E5E]"
                  style={MONO_FONT}
                >
                  San Borja, Lima · 365 días
                </p>
              </div>

              <h1
                className="mt-5 text-[2.2rem] font-normal leading-[1.09] tracking-[-0.025em] text-[#2A2E2A] sm:text-[3rem] lg:text-[3.45rem]"
                style={DISPLAY_FONT}
              >
                Acompañamiento psicológico{" "}
                <span className="italic text-[#5A6E5E]">cercano</span>, los 365
                días del año
              </h1>

              <p className="mt-5 max-w-[50ch] text-[15.5px] leading-[1.72] text-[#4F564E] sm:text-[16.5px]">
                Un espacio sereno y confidencial para personas y familias.
                Antes de recorrer menús extensos, elige con calma cómo prefieres
                iniciar tu conversación.
              </p>

              {/* Clear modality distinction pills */}
              <div className="mt-7">
                <p
                  className="text-[11px] uppercase tracking-[0.15em] text-[#5E655D]"
                  style={MONO_FONT}
                >
                  Tres modalidades claras
                </p>
                <div className="mt-3 flex flex-wrap gap-2.5">
                  {MODALITIES.map((item) => {
                    const isActive = modality === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelectHeroModality(item.id)}
                        className={`inline-flex min-h-[42px] items-center gap-2 rounded-full border px-4 py-2 text-[13px] transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5A6E5E]/40 ${
                          isActive
                            ? "border-[#5A6E5E] bg-[#5A6E5E] text-[#FAF9F5]"
                            : "border-[#2A2E2A]/14 bg-[#FAF9F5] text-[#2A2E2A] hover:border-[#5A6E5E]/50 hover:bg-[#E8EDE8]"
                        }`}
                      >
                        <ModalityIcon
                          id={item.id}
                          className={`h-3.5 w-3.5 ${
                            isActive ? "text-[#FAF9F5]" : "text-[#5A6E5E]"
                          }`}
                        />
                        <span>{item.heroPill}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
                <a
                  href="#orientacion"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-full bg-[#5A6E5E] px-6 py-3 text-[14.5px] font-medium text-[#FAF9F5] transition-colors duration-200 hover:bg-[#4A5C4E] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5A6E5E]/45 focus-visible:ring-offset-2 focus-visible:ring-offset-[#F5F3EE]"
                >
                  <span>Iniciar orientación confidencial</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
                <a
                  href="#programas"
                  className="inline-flex min-h-[44px] items-center justify-center px-1 text-[14.5px] text-[#4F564E] underline decoration-[#B88E78] decoration-1 underline-offset-[6px] transition-colors hover:text-[#2A2E2A] hover:decoration-[#5A6E5E] sm:justify-start"
                >
                  Ver programas clínicos
                </a>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.08, ease: CALM_EASE }}
              className="lg:col-span-6"
            >
              <figure className="overflow-hidden rounded-[22px] border border-[#2A2E2A]/10 bg-[#EDEAE2]">
                <div className="aspect-[16/10] w-full overflow-hidden">
                  <img
                    src="/images/propuestas/libbera-psicologia.webp"
                    alt="Consultorio luminoso con sillones color lino, mesa de piedra clara y planta verde en Libbera Centro Psicológico"
                    loading="eager"
                    decoding="async"
                    className="h-full w-full object-cover object-center"
                  />
                </div>
              </figure>
              <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 px-1">
                <p className="text-[13px] text-[#4F564E]">
                  Sede San Borja · {ADDRESS_FULL}
                </p>
                <p
                  className="text-[11px] uppercase tracking-[0.14em] text-[#7F5946]"
                  style={MONO_FONT}
                >
                  Atención reservada
                </p>
              </div>
            </motion.div>
          </div>

          {/* Calm modality distinction strip */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.6, ease: CALM_EASE }}
            className="mt-14 grid grid-cols-1 divide-y divide-[#2A2E2A]/10 border-y border-[#2A2E2A]/10 sm:mt-16 md:grid-cols-3 md:divide-x md:divide-y-0"
          >
            {MODALITIES.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-3 py-6 md:px-6 md:first:pl-0 md:last:pr-0"
              >
                <div>
                  <p
                    className="text-[11px] uppercase tracking-[0.15em] text-[#7F5946]"
                    style={MONO_FONT}
                  >
                    {item.index} · {item.heroPill}
                  </p>
                  <p className="mt-2.5 text-[14.5px] leading-[1.65] text-[#4F564E]">
                    {item.detail}
                  </p>
                </div>
                <p
                  className="text-[11px] tracking-[0.06em] text-[#5E655D]"
                  style={MONO_FONT}
                >
                  {item.meta}
                </p>
              </div>
            ))}
          </motion.div>
        </section>

        {/* Clean 4-Program editorial cards */}
        <section
          id="programas"
          className="mx-auto max-w-6xl px-5 py-14 sm:px-8 sm:py-20 lg:py-24"
        >
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.6, ease: CALM_EASE }}
            className="flex flex-col justify-between gap-6 md:flex-row md:items-end"
          >
            <div className="max-w-xl">
              <p
                className="text-[11px] uppercase tracking-[0.16em] text-[#5A6E5E]"
                style={MONO_FONT}
              >
                Programas clínicos
              </p>
              <h2
                className="mt-3 text-[1.95rem] font-normal leading-[1.14] tracking-[-0.02em] text-[#2A2E2A] sm:text-[2.45rem]"
                style={DISPLAY_FONT}
              >
                Áreas de acompañamiento organizadas con{" "}
                <span className="italic text-[#5A6E5E]">claridad</span>
              </h2>
            </div>
            <p className="max-w-md text-[15px] leading-[1.68] text-[#4F564E]">
              Cada proceso comienza escuchando el contexto real de la persona y,
              cuando corresponde, el de su familia. Sin apuros ni etiquetas.
            </p>
          </motion.div>

          <div className="mt-10 grid grid-cols-1 gap-5 md:mt-12 md:grid-cols-2 md:gap-6">
            {PROGRAMS.map((program, idx) => {
              const isSelected = focusArea === program.id;
              return (
                <motion.article
                  key={program.id}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{
                    duration: 0.55,
                    delay: idx * 0.06,
                    ease: CALM_EASE,
                  }}
                  className={`flex flex-col justify-between rounded-[20px] border p-6 transition-colors duration-250 sm:p-8 ${
                    isSelected
                      ? "border-[#5A6E5E]/45 bg-[#FAF9F5]"
                      : "border-[#2A2E2A]/10 bg-[#FAF9F5]/85 hover:border-[#5A6E5E]/35 hover:bg-[#FAF9F5]"
                  }`}
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className="text-[11px] uppercase tracking-[0.16em] text-[#7F5946]"
                        style={MONO_FONT}
                      >
                        {program.index} · {program.tag}
                      </span>
                      <span
                        className="rounded-full bg-[#E8EDE8] px-3 py-1 text-[10.5px] tracking-[0.04em] text-[#4A5C4E]"
                        style={MONO_FONT}
                      >
                        {program.modalities}
                      </span>
                    </div>

                    <h3
                      className="mt-5 text-[1.5rem] font-normal leading-[1.2] tracking-[-0.015em] text-[#2A2E2A] sm:text-[1.68rem]"
                      style={DISPLAY_FONT}
                    >
                      {program.title}
                    </h3>

                    <p className="mt-3.5 text-[15px] leading-[1.7] text-[#4F564E]">
                      {program.summary}
                    </p>
                  </div>

                  <div className="mt-7 flex flex-col gap-3 border-t border-[#2A2E2A]/8 pt-5 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-[13px] text-[#5E655D]">
                      {program.supportNote}
                    </p>
                    <button
                      type="button"
                      onClick={() => handleSelectProgram(program.id)}
                      className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 self-start text-[13.5px] font-medium text-[#5A6E5E] transition-colors hover:text-[#2A2E2A] focus:outline-none focus-visible:underline underline-offset-4 sm:self-auto"
                    >
                      <span>Consultar por esta área</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </motion.article>
              );
            })}
          </div>

          <p className="mt-6 text-[13px] leading-[1.6] text-[#5E655D]">
            La información de esta página tiene fines orientativos y no
            reemplaza una evaluación clínica profesional ni constituye un
            diagnóstico.
          </p>
        </section>

        {/* Interactive Confidential First-Step Selector */}
        <section
          id="orientacion"
          className="border-y border-[#2A2E2A]/10 bg-[#EDEAE2]/75 py-16 sm:py-20 lg:py-24"
        >
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.6, ease: CALM_EASE }}
              className="max-w-2xl"
            >
              <p
                className="text-[11px] uppercase tracking-[0.16em] text-[#5A6E5E]"
                style={MONO_FONT}
              >
                Orientación confidencial · {REFERENCE_CODE}
              </p>
              <h2
                className="mt-3 text-[1.95rem] font-normal leading-[1.14] tracking-[-0.02em] text-[#2A2E2A] sm:text-[2.45rem]"
                style={DISPLAY_FONT}
              >
                Da el primer paso{" "}
                <span className="italic text-[#5A6E5E]">a tu ritmo</span>
              </h2>
              <p className="mt-4 text-[15px] leading-[1.7] text-[#4F564E] sm:text-[15.5px]">
                Elige tres opciones sencillas para preparar un mensaje discreto
                antes de llamar o escribir. Nada se envía ni se guarda en ningún
                servidor desde esta vista.
              </p>
            </motion.div>

            <div className="mt-10 grid grid-cols-1 items-start gap-8 lg:mt-12 lg:grid-cols-12 lg:gap-10">
              {/* Left 3-step selector */}
              <div className="space-y-9 lg:col-span-7">
                {/* Step 1 */}
                <fieldset className="space-y-3.5">
                  <legend className="flex items-center gap-3 text-[14px] font-medium text-[#2A2E2A]">
                    <span
                      className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#5A6E5E] text-[10.5px] text-[#FAF9F5]"
                      style={MONO_FONT}
                    >
                      01
                    </span>
                    <span>¿Para quién es esta consulta?</span>
                  </legend>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {RECIPIENTS.map((item) => {
                      const active = recipient === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            setRecipient(item.id);
                            setCopyState("idle");
                          }}
                          aria-pressed={active}
                          className={`flex min-h-[76px] flex-col items-start justify-center rounded-[16px] border px-5 py-4 text-left transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5A6E5E]/40 ${
                            active
                              ? "border-[#5A6E5E] bg-[#FAF9F5] text-[#2A2E2A]"
                              : "border-[#2A2E2A]/12 bg-[#F5F3EE]/85 text-[#4F564E] hover:border-[#5A6E5E]/40 hover:bg-[#FAF9F5]"
                          }`}
                        >
                          <div className="flex w-full items-center justify-between gap-2">
                            <span className="text-[15px] font-medium text-[#2A2E2A]">
                              {item.label}
                            </span>
                            <span
                              className={`flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full border transition-colors ${
                                active
                                  ? "border-[#5A6E5E] bg-[#5A6E5E] text-[#FAF9F5]"
                                  : "border-[#2A2E2A]/22"
                              }`}
                              aria-hidden="true"
                            >
                              {active && <Check className="h-2.5 w-2.5" />}
                            </span>
                          </div>
                          <span className="mt-1.5 text-[13px] leading-[1.5] text-[#5E655D]">
                            {item.helper}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                {/* Step 2 */}
                <fieldset className="space-y-3.5">
                  <legend className="flex items-center gap-3 text-[14px] font-medium text-[#2A2E2A]">
                    <span
                      className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#5A6E5E] text-[10.5px] text-[#FAF9F5]"
                      style={MONO_FONT}
                    >
                      02
                    </span>
                    <span>Modalidad preferida</span>
                  </legend>
                  <div className="grid grid-cols-1 gap-3">
                    {MODALITIES.map((item) => {
                      const active = modality === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            setModality(item.id);
                            setCopyState("idle");
                          }}
                          aria-pressed={active}
                          className={`flex min-h-[68px] items-start justify-between gap-4 rounded-[16px] border px-5 py-4 text-left transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5A6E5E]/40 ${
                            active
                              ? "border-[#5A6E5E] bg-[#FAF9F5]"
                              : "border-[#2A2E2A]/12 bg-[#F5F3EE]/85 hover:border-[#5A6E5E]/40 hover:bg-[#FAF9F5]"
                          }`}
                        >
                          <div className="flex items-start gap-3.5">
                            <span
                              className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors ${
                                active
                                  ? "bg-[#E8EDE8] text-[#4A5C4E]"
                                  : "bg-[#EDEAE2] text-[#5E655D]"
                              }`}
                            >
                              <ModalityIcon
                                id={item.id}
                                className="h-4 w-4"
                              />
                            </span>
                            <div>
                              <span className="block text-[15px] font-medium text-[#2A2E2A]">
                                {item.label}
                              </span>
                              <span className="mt-0.5 block text-[13px] leading-[1.5] text-[#5E655D]">
                                {item.subtitle} · {item.meta}
                              </span>
                            </div>
                          </div>
                          <span
                            className={`mt-1 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full border transition-colors ${
                              active
                                ? "border-[#5A6E5E] bg-[#5A6E5E] text-[#FAF9F5]"
                                : "border-[#2A2E2A]/22"
                            }`}
                            aria-hidden="true"
                          >
                            {active && <Check className="h-2.5 w-2.5" />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                {/* Step 3 */}
                <fieldset className="space-y-3.5">
                  <legend className="flex items-center gap-3 text-[14px] font-medium text-[#2A2E2A]">
                    <span
                      className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#5A6E5E] text-[10.5px] text-[#FAF9F5]"
                      style={MONO_FONT}
                    >
                      03
                    </span>
                    <span>Área de consulta</span>
                  </legend>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {FOCUS_OPTIONS.map((item) => {
                      const active = focusArea === item.id;
                      const isOpenOption = item.id === "abierta";
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            setFocusArea(item.id);
                            setCopyState("idle");
                          }}
                          aria-pressed={active}
                          className={`flex min-h-[68px] flex-col items-start justify-center rounded-[16px] border px-4.5 py-3.5 text-left transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5A6E5E]/40 ${
                            isOpenOption ? "sm:col-span-2" : ""
                          } ${
                            active
                              ? "border-[#5A6E5E] bg-[#FAF9F5]"
                              : "border-[#2A2E2A]/12 bg-[#F5F3EE]/85 hover:border-[#5A6E5E]/40 hover:bg-[#FAF9F5]"
                          }`}
                        >
                          <div className="flex w-full items-center justify-between gap-2">
                            <span className="text-[14.5px] font-medium text-[#2A2E2A]">
                              {item.label}
                            </span>
                            <span
                              className={`h-2 w-2 shrink-0 rounded-full transition-colors ${
                                active ? "bg-[#5A6E5E]" : "bg-[#2A2E2A]/18"
                              }`}
                              aria-hidden="true"
                            />
                          </div>
                          <span className="mt-1 text-[12.5px] leading-[1.48] text-[#5E655D]">
                            {item.description}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </fieldset>
              </div>

              {/* Right discreet orientation card */}
              <div className="lg:col-span-5 lg:sticky lg:top-24">
                <div className="rounded-[22px] border border-[#2A2E2A]/12 bg-[#FAF9F5] p-6 sm:p-7">
                  <div className="flex items-center justify-between gap-3 border-b border-[#2A2E2A]/8 pb-4">
                    <div className="flex items-center gap-2">
                      <Lock
                        className="h-3.5 w-3.5 text-[#5A6E5E]"
                        aria-hidden="true"
                      />
                      <span
                        className="text-[11px] uppercase tracking-[0.14em] text-[#5A6E5E]"
                        style={MONO_FONT}
                      >
                        Resumen privado
                      </span>
                    </div>
                    <span
                      className="rounded-full bg-[#EDEAE2] px-2.5 py-1 text-[10.5px] tracking-[0.08em] text-[#4F564E]"
                      style={MONO_FONT}
                    >
                      {REFERENCE_CODE}
                    </span>
                  </div>

                  <AnimatePresence mode="wait">
                    <motion.div
                      key={`${recipient}-${modality}-${focusArea}`}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.25, ease: CALM_EASE }}
                      className="mt-5"
                    >
                      <h3
                        className="text-[1.4rem] font-normal leading-[1.24] text-[#2A2E2A]"
                        style={DISPLAY_FONT}
                      >
                        {orientation.title}
                      </h3>

                      <dl className="mt-4 space-y-2.5 border-y border-[#2A2E2A]/8 py-4 text-[13.5px]">
                        <div className="flex items-baseline justify-between gap-4">
                          <dt className="text-[#5E655D]">Consulta</dt>
                          <dd className="text-right font-medium text-[#2A2E2A]">
                            {recipient === "mi" ? "Para mí" : "Para un familiar"}
                          </dd>
                        </div>
                        <div className="flex items-baseline justify-between gap-4">
                          <dt className="text-[#5E655D]">Modalidad</dt>
                          <dd className="text-right font-medium text-[#2A2E2A]">
                            {selectedModality.shortLabel}
                          </dd>
                        </div>
                        <div className="flex items-baseline justify-between gap-4">
                          <dt className="text-[#5E655D]">Enfoque</dt>
                          <dd className="text-right font-medium text-[#2A2E2A]">
                            {selectedFocus.label}
                          </dd>
                        </div>
                      </dl>

                      <p className="mt-4 text-[14px] leading-[1.65] text-[#4F564E]">
                        {orientation.nextStep}
                      </p>

                      {orientation.modalityNote && (
                        <div className="mt-4 rounded-[12px] border border-[#B88E78]/40 bg-[#B88E78]/10 px-4 py-3 text-[13px] leading-[1.58] text-[#5C3F31]">
                          {orientation.modalityNote}
                        </div>
                      )}

                      <div className="mt-5">
                        <p
                          className="text-[10.5px] uppercase tracking-[0.14em] text-[#5E655D]"
                          style={MONO_FONT}
                        >
                          Mensaje sugerido de primer contacto
                        </p>
                        <div className="mt-2 rounded-[14px] border border-[#2A2E2A]/10 bg-[#F5F3EE] p-4 text-[13.5px] leading-[1.65] text-[#2A2E2A]">
                          {orientation.message}
                        </div>
                      </div>
                    </motion.div>
                  </AnimatePresence>

                  <div className="mt-5 flex flex-col gap-2.5">
                    <button
                      type="button"
                      onClick={handleCopyMessage}
                      className={`inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full border px-5 py-2.5 text-[14px] font-medium transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5A6E5E]/40 ${
                        copyState === "copied"
                          ? "border-[#5A6E5E] bg-[#E8EDE8] text-[#3F4F42]"
                          : "border-[#2A2E2A]/15 bg-[#F5F3EE] text-[#2A2E2A] hover:border-[#5A6E5E]/45 hover:bg-[#E8EDE8]"
                      }`}
                    >
                      {copyState === "copied" ? (
                        <>
                          <Check className="h-4 w-4" aria-hidden="true" />
                          <span>Mensaje copiado</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4" aria-hidden="true" />
                          <span>Copiar mensaje</span>
                        </>
                      )}
                    </button>

                    <a
                      href={orientation.mailtoHref}
                      className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#5A6E5E] px-4 py-3 text-center text-[13px] font-medium text-[#FAF9F5] transition-colors duration-200 hover:bg-[#4A5C4E] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5A6E5E]/45 sm:px-5 sm:text-[14px]"
                    >
                      <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span className="truncate">
                        Escribir a {EMAIL_ADDRESS}
                      </span>
                    </a>

                    <a
                      href={PHONE_HREF}
                      className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full border border-[#5A6E5E]/35 bg-transparent px-5 py-2.5 text-[14px] font-medium text-[#4A5C4E] transition-colors duration-200 hover:border-[#5A6E5E] hover:bg-[#E8EDE8]/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5A6E5E]/40"
                    >
                      <Phone className="h-4 w-4" aria-hidden="true" />
                      <span>Llamar · {PHONE_DISPLAY}</span>
                    </a>
                  </div>

                  {copyState === "error" && (
                    <p
                      role="status"
                      className="mt-3 text-center text-[12.5px] text-[#7F5946]"
                    >
                      No se pudo copiar automáticamente; puedes seleccionar el
                      texto sugerido.
                    </p>
                  )}

                  <p className="mt-4 text-center text-[12px] leading-[1.55] text-[#5E655D]">
                    Esta selección es completamente local. No se almacena ni se
                    comparte hasta que tú decidas contactar al centro.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Calm reassurance & contact section */}
        <section
          id="contacto"
          className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20 lg:py-24"
        >
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.6, ease: CALM_EASE }}
            className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-14"
          >
            <div className="lg:col-span-6">
              <p
                className="text-[11px] uppercase tracking-[0.16em] text-[#5A6E5E]"
                style={MONO_FONT}
              >
                Tranquilidad y contacto
              </p>
              <h2
                className="mt-3 text-[1.95rem] font-normal leading-[1.15] tracking-[-0.02em] text-[#2A2E2A] sm:text-[2.4rem]"
                style={DISPLAY_FONT}
              >
                Un espacio pensado para escucharte{" "}
                <span className="italic text-[#5A6E5E]">sin prisa</span>
              </h2>
              <p className="mt-4 max-w-[52ch] text-[15px] leading-[1.72] text-[#4F564E]">
                Pedir orientación no implica tomar una decisión definitiva el
                primer día. El objetivo es resolver tus dudas con respeto y
                acompañarte a elegir la modalidad que mejor encaje contigo.
              </p>

              <div className="mt-9 space-y-6 border-t border-[#2A2E2A]/10 pt-7">
                {REASSURANCE_ITEMS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.title} className="flex items-start gap-4">
                      <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#E8EDE8] text-[#4A5C4E]">
                        <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                      </span>
                      <div>
                        <h3 className="text-[15.5px] font-medium text-[#2A2E2A]">
                          {item.title}
                        </h3>
                        <p className="mt-1 text-[14.5px] leading-[1.65] text-[#4F564E]">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-[22px] border border-[#2A2E2A]/10 bg-[#FAF9F5] p-6 sm:p-8 lg:p-9">
                <p
                  className="text-[11px] uppercase tracking-[0.16em] text-[#7F5946]"
                  style={MONO_FONT}
                >
                  Datos de atención · Libbera Centro Psicológico
                </p>

                <dl className="mt-6 divide-y divide-[#2A2E2A]/8">
                  <div className="flex items-start gap-3.5 pb-5">
                    <MapPin
                      className="mt-1 h-4.5 w-4.5 shrink-0 text-[#5A6E5E]"
                      aria-hidden="true"
                    />
                    <div>
                      <dt
                        className="text-[11px] uppercase tracking-[0.12em] text-[#5E655D]"
                        style={MONO_FONT}
                      >
                        Dirección · Sede San Borja
                      </dt>
                      <dd className="mt-1 text-[15.5px] text-[#2A2E2A]">
                        {ADDRESS_FULL}
                      </dd>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5 py-5">
                    <Phone
                      className="mt-1 h-4.5 w-4.5 shrink-0 text-[#5A6E5E]"
                      aria-hidden="true"
                    />
                    <div>
                      <dt
                        className="text-[11px] uppercase tracking-[0.12em] text-[#5E655D]"
                        style={MONO_FONT}
                      >
                        Teléfono de coordinación
                      </dt>
                      <dd className="mt-1">
                        <a
                          href={PHONE_HREF}
                          className="text-[15.5px] text-[#2A2E2A] underline decoration-[#B88E78] underline-offset-4 transition-colors hover:text-[#5A6E5E]"
                        >
                          {PHONE_DISPLAY}
                        </a>
                      </dd>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5 py-5">
                    <Mail
                      className="mt-1 h-4.5 w-4.5 shrink-0 text-[#5A6E5E]"
                      aria-hidden="true"
                    />
                    <div>
                      <dt
                        className="text-[11px] uppercase tracking-[0.12em] text-[#5E655D]"
                        style={MONO_FONT}
                      >
                        Correo de informes
                      </dt>
                      <dd className="mt-1">
                        <a
                          href={`mailto:${EMAIL_ADDRESS}`}
                          className="break-all text-[15.5px] text-[#2A2E2A] underline decoration-[#B88E78] underline-offset-4 transition-colors hover:text-[#5A6E5E]"
                        >
                          {EMAIL_ADDRESS}
                        </a>
                      </dd>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5 py-5">
                    <Clock
                      className="mt-1 h-4.5 w-4.5 shrink-0 text-[#5A6E5E]"
                      aria-hidden="true"
                    />
                    <div>
                      <dt
                        className="text-[11px] uppercase tracking-[0.12em] text-[#5E655D]"
                        style={MONO_FONT}
                      >
                        Horario y cobertura
                      </dt>
                      <dd className="mt-1 text-[15.5px] text-[#2A2E2A]">
                        Atención presencial y virtual los 365 días del año.
                      </dd>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5 pt-5">
                    <Globe
                      className="mt-1 h-4.5 w-4.5 shrink-0 text-[#5A6E5E]"
                      aria-hidden="true"
                    />
                    <div>
                      <dt
                        className="text-[11px] uppercase tracking-[0.12em] text-[#5E655D]"
                        style={MONO_FONT}
                      >
                        Sitio web original
                      </dt>
                      <dd className="mt-1">
                        <a
                          href={ORIGINAL_SITE}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-[15px] text-[#4F564E] underline decoration-[#2A2E2A]/25 underline-offset-4 transition-colors hover:text-[#2A2E2A]"
                        >
                          <span>libbera.com.pe</span>
                          <ArrowUpRight
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                        </a>
                      </dd>
                    </div>
                  </div>
                </dl>

                <div className="mt-6 rounded-[14px] bg-[#EDEAE2]/80 px-4 py-3.5 text-[13px] leading-[1.6] text-[#4F564E]">
                  <span className="font-medium text-[#2A2E2A]">
                    Sede Mala (internamiento):
                  </span>{" "}
                  las evaluaciones residenciales se coordinan previamente a
                  través del equipo de San Borja. En caso de urgencia inmediata,
                  acude al establecimiento de salud más cercano o contacta a los
                  servicios de emergencia locales.
                </div>
              </div>
            </div>
          </motion.div>
        </section>

        {/* Footer with pb-24 clearance for floating proposal bar */}
        <footer className="border-t border-[#2A2E2A]/10 bg-[#EDEAE2]/60 pb-24 pt-12">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <div className="flex flex-col justify-between gap-6 border-b border-[#2A2E2A]/10 pb-8 md:flex-row md:items-end">
              <div>
                <p
                  className="text-[1.65rem] font-normal tracking-[-0.025em] text-[#2A2E2A]"
                  style={DISPLAY_FONT}
                >
                  Libbera Centro Psicológico
                </p>
                <p className="mt-1.5 text-[14px] text-[#4F564E]">
                  {ADDRESS_FULL} · {PHONE_DISPLAY} · {EMAIL_ADDRESS}
                </p>
              </div>
              <div className="flex flex-wrap gap-6 text-[13.5px] text-[#4F564E]">
                {NAV_LINKS.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    className="transition-colors hover:text-[#2A2E2A]"
                  >
                    {link.label}
                  </a>
                ))}
              </div>
            </div>

            <p className="mt-6 text-[12.5px] leading-[1.68] text-[#5E655D]">
              Muestra web inicial preparada para Libbera Centro Psicológico
              (San Borja) · ¿Deseas la versión completa con mayor diseño,
              animaciones e impacto? Escribe a{" "}
              <a
                href={`mailto:${CONTACT_PROPOSAL_EMAIL}`}
                className="text-[#4F564E] underline decoration-[#B88E78] underline-offset-4 transition-colors hover:text-[#2A2E2A]"
              >
                {CONTACT_PROPOSAL_EMAIL}
              </a>
            </p>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}
