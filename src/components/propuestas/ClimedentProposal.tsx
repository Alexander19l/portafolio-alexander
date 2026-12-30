"use client";

import { useMemo, useState } from "react";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  type Transition,
} from "framer-motion";
import {
  Activity,
  ArrowDownRight,
  ArrowRight,
  Baby,
  Calendar,
  Check,
  Clock,
  Component as ComponentIcon,
  Copy,
  Crown,
  Droplets,
  ExternalLink,
  HeartPulse,
  Layers,
  Mail,
  MapPin,
  Menu,
  Phone,
  RotateCcw,
  ShieldCheck,
  ShieldPlus,
  Smile,
  Sparkles,
  Stethoscope,
  Sun,
  X,
  type LucideIcon,
} from "lucide-react";

type SpecialtyCategory =
  | "Todas"
  | "Estética"
  | "Rehabilitación"
  | "Prevención"
  | "Infantil y Ortodoncia";

type BookableCategory = Exclude<SpecialtyCategory, "Todas">;
type ShiftOption = "Mañana" | "Tarde" | "Sábado";
type PatientType = "Primera evaluación" | "Control";

interface ServiceItem {
  readonly id: string;
  readonly index: string;
  readonly name: string;
  readonly category: BookableCategory;
  readonly duration: string;
  readonly description: string;
  readonly icon: LucideIcon;
}

interface ShiftMeta {
  readonly label: ShiftOption;
  readonly hours: string;
  readonly note: string;
}

interface PillarItem {
  readonly number: string;
  readonly title: string;
  readonly description: string;
}

interface AppointmentSummary {
  readonly code: string;
  readonly category: BookableCategory;
  readonly serviceName: string;
  readonly shift: ShiftOption;
  readonly shiftHours: string;
  readonly patientType: PatientType;
  readonly patientName: string;
  readonly contact: string;
  readonly notes: string;
  readonly duration: string;
}

const CLINIC_INFO = {
  name: "Climedent",
  district: "Lince",
  address: "Jr. Francisco Lazo 1885, Lince, Lima",
  phones: [
    { display: "992 843 591", href: "tel:+51992843591" },
    { display: "992 842 591", href: "tel:+51992842591" },
  ],
  email: "citasclimedent@gmail.com",
  websiteUrl: "https://clinicadentallince.com",
  websiteLabel: "clinicadentallince.com",
  heroImage: "/images/propuestas/climedent.webp",
  sampleContactEmail: "gatodurmiendo1342@gmail.com",
} as const;

const CATEGORIES: readonly SpecialtyCategory[] = [
  "Todas",
  "Estética",
  "Rehabilitación",
  "Prevención",
  "Infantil y Ortodoncia",
];

const BOOKABLE_CATEGORIES: readonly BookableCategory[] = [
  "Estética",
  "Rehabilitación",
  "Prevención",
  "Infantil y Ortodoncia",
];

const SERVICES: readonly ServiceItem[] = [
  {
    id: "rehabilitacion-oral",
    index: "01",
    name: "Rehabilitación oral",
    category: "Rehabilitación",
    duration: "60 min",
    description:
      "Plan integral para recuperar la mordida, la comodidad y la armonía dental en casos que requieren varias etapas.",
    icon: Layers,
  },
  {
    id: "coronas-y-carillas",
    index: "02",
    name: "Coronas y carillas",
    category: "Estética",
    duration: "45–60 min",
    description:
      "Restauraciones fijas diseñadas para devolver forma, proporción y acabado natural a las piezas visibles.",
    icon: Crown,
  },
  {
    id: "protesis-dentales",
    index: "03",
    name: "Prótesis dentales",
    category: "Rehabilitación",
    duration: "45–60 min",
    description:
      "Soluciones fijas o removibles planificadas para brindar estabilidad al hablar y masticar con tranquilidad.",
    icon: ComponentIcon,
  },
  {
    id: "blanqueamiento-dental",
    index: "04",
    name: "Blanqueamiento dental",
    category: "Estética",
    duration: "45–60 min",
    description:
      "Aclarado controlado del tono dental con evaluación previa para cuidar el esmalte y lograr un resultado sereno.",
    icon: Sun,
  },
  {
    id: "resinas-esteticas",
    index: "05",
    name: "Resinas estéticas",
    category: "Estética",
    duration: "30–45 min",
    description:
      "Reconstrucciones discretas del color natural del diente para corregir caries, desgastes o pequeños bordes.",
    icon: Sparkles,
  },
  {
    id: "implantes-dentales",
    index: "06",
    name: "Implantes dentales",
    category: "Rehabilitación",
    duration: "60 min",
    description:
      "Reemplazo seguro de piezas ausentes mediante planificación clínica cuidadosa y seguimiento personalizado.",
    icon: ShieldPlus,
  },
  {
    id: "profilaxis-y-limpieza",
    index: "07",
    name: "Profilaxis y limpieza",
    category: "Prevención",
    duration: "30–45 min",
    description:
      "Higiene profesional suave para retirar sarro y placa, proteger las encías y mantener controles al día.",
    icon: Droplets,
  },
  {
    id: "endodoncia",
    index: "08",
    name: "Endodoncia",
    category: "Prevención",
    duration: "60 min",
    description:
      "Atención precisa del conducto dental orientada a aliviar molestias y conservar la pieza natural.",
    icon: Activity,
  },
  {
    id: "extracciones",
    index: "09",
    name: "Extracciones",
    category: "Prevención",
    duration: "30–45 min",
    description:
      "Procedimientos realizados con calma, diagnóstico claro e indicaciones precisas para una recuperación tranquila.",
    icon: Stethoscope,
  },
  {
    id: "periodoncia",
    index: "10",
    name: "Periodoncia",
    category: "Prevención",
    duration: "45 min",
    description:
      "Evaluación y cuidado especializado de las encías y el soporte óseo que mantiene firme cada diente.",
    icon: HeartPulse,
  },
  {
    id: "odontopediatria",
    index: "11",
    name: "Odontopediatría",
    category: "Infantil y Ortodoncia",
    duration: "30–45 min",
    description:
      "Atención cercana y paciente para acompañar la salud dental de niñas y niños desde sus primeros controles.",
    icon: Baby,
  },
  {
    id: "ortodoncia-y-brackets",
    index: "12",
    name: "Ortodoncia y brackets",
    category: "Infantil y Ortodoncia",
    duration: "45 min",
    description:
      "Alineación progresiva de la sonrisa y la mordida con controles periódicos adaptados a cada etapa.",
    icon: Smile,
  },
];

const SHIFTS: readonly ShiftMeta[] = [
  {
    label: "Mañana",
    hours: "9:00 – 13:00",
    note: "Ideal para evaluaciones y limpiezas",
  },
  {
    label: "Tarde",
    hours: "14:00 – 19:00",
    note: "Horario amplio entre semana",
  },
  {
    label: "Sábado",
    hours: "9:00 – 13:00",
    note: "Sujeto a confirmación de agenda",
  },
];

const PILLARS: readonly PillarItem[] = [
  {
    number: "01",
    title: "Diagnóstico sin apuros",
    description:
      "Cada tratamiento parte de una revisión clara que te explica las opciones antes de iniciar cualquier procedimiento.",
  },
  {
    number: "02",
    title: "Cuidado integral en un solo lugar",
    description:
      "Desde profilaxis y odontopediatría hasta rehabilitación oral, prótesis e implantes en nuestra sede de Lince.",
  },
  {
    number: "03",
    title: "Atención pensada para ti",
    description:
      "Coordinación directa por teléfono o correo para organizar tu turno según la especialidad que necesitas.",
  },
];

const EASE_CALM = [0.22, 1, 0.36, 1] as const;

const REVEAL_TRANSITION: Transition = {
  duration: 0.65,
  ease: EASE_CALM,
};

function generateAppointmentCode(
  category: BookableCategory,
  serviceName: string,
  shift: ShiftOption,
  patientType: PatientType,
  patientName: string
): string {
  const seed = `${category}|${serviceName}|${shift}|${patientType}|${patientName
    .trim()
    .toLowerCase()}`;
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) % 900;
  }
  const digits = String(100 + hash);
  return `CLM-LIN-${digits}`;
}

function buildCopyMessage(summary: AppointmentSummary): string {
  const lines = [
    `Solicitud de cita (muestra) — ${CLINIC_INFO.name} Lince`,
    `Código de referencia: ${summary.code}`,
    `Paciente: ${summary.patientName}`,
    `Contacto: ${summary.contact}`,
    `Área: ${summary.category}`,
    `Especialidad: ${summary.serviceName}`,
    `Tipo de consulta: ${summary.patientType}`,
    `Turno preferido: ${summary.shift} (${summary.shiftHours} · referencial)`,
    `Sede: ${CLINIC_INFO.address}`,
  ];
  if (summary.notes) {
    lines.push(`Nota: ${summary.notes}`);
  }
  lines.push(
    "",
    `Por favor confirmar disponibilidad al ${CLINIC_INFO.phones[0].display} o ${CLINIC_INFO.email}.`
  );
  return lines.join("\n");
}

function fallbackCopyText(text: string): boolean {
  if (typeof document === "undefined") return false;
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  textarea.style.pointerEvents = "none";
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

export function ClimedentProposal() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState<SpecialtyCategory>("Todas");

  const [selectedCategory, setSelectedCategory] =
    useState<BookableCategory>("Estética");
  const [selectedServiceId, setSelectedServiceId] =
    useState<string>("coronas-y-carillas");
  const [selectedShift, setSelectedShift] = useState<ShiftOption>("Mañana");
  const [patientType, setPatientType] =
    useState<PatientType>("Primera evaluación");
  const [patientName, setPatientName] = useState("");
  const [contact, setContact] = useState("");
  const [notes, setNotes] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [summary, setSummary] = useState<AppointmentSummary | null>(null);
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);

  const filteredServices = useMemo(() => {
    if (activeFilter === "Todas") return SERVICES;
    return SERVICES.filter((service) => service.category === activeFilter);
  }, [activeFilter]);

  const categoryServices = useMemo(
    () => SERVICES.filter((service) => service.category === selectedCategory),
    [selectedCategory]
  );

  const selectedService = useMemo(
    () =>
      SERVICES.find((service) => service.id === selectedServiceId) ??
      categoryServices[0] ??
      SERVICES[0],
    [selectedServiceId, categoryServices]
  );

  const selectedShiftMeta = useMemo(
    () => SHIFTS.find((item) => item.label === selectedShift) ?? SHIFTS[0],
    [selectedShift]
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<SpecialtyCategory, number> = {
      Todas: SERVICES.length,
      Estética: 0,
      Rehabilitación: 0,
      Prevención: 0,
      "Infantil y Ortodoncia": 0,
    };
    for (const service of SERVICES) {
      counts[service.category] += 1;
    }
    return counts;
  }, []);

  const handleCategoryChange = (category: BookableCategory) => {
    setSelectedCategory(category);
    const firstInCategory = SERVICES.find((s) => s.category === category);
    if (firstInCategory) {
      setSelectedServiceId(firstInCategory.id);
    }
    setSummary(null);
    setCopied(false);
    setCopyFailed(false);
  };

  const handlePreselectService = (service: ServiceItem) => {
    setSelectedCategory(service.category);
    setSelectedServiceId(service.id);
    setSummary(null);
    setFormError(null);
    setCopied(false);
    setCopyFailed(false);
    const target = document.getElementById("agenda");
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedName = patientName.trim();
    const trimmedContact = contact.trim();

    if (trimmedName.length < 2) {
      setFormError("Ingresa tu nombre para generar el resumen de solicitud.");
      return;
    }
    if (trimmedContact.length < 6) {
      setFormError("Indica un teléfono o correo electrónico de contacto.");
      return;
    }

    setFormError(null);
    setCopied(false);
    setCopyFailed(false);

    const code = generateAppointmentCode(
      selectedCategory,
      selectedService.name,
      selectedShift,
      patientType,
      trimmedName
    );

    setSummary({
      code,
      category: selectedCategory,
      serviceName: selectedService.name,
      shift: selectedShift,
      shiftHours: selectedShiftMeta.hours,
      patientType,
      patientName: trimmedName,
      contact: trimmedContact,
      notes: notes.trim(),
      duration: selectedService.duration,
    });
  };

  const handleCopySummary = async () => {
    if (!summary) return;
    const text = buildCopyMessage(summary);
    let succeeded = false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        succeeded = true;
      } else {
        succeeded = fallbackCopyText(text);
      }
    } catch {
      succeeded = fallbackCopyText(text);
    }

    if (succeeded) {
      setCopied(true);
      setCopyFailed(false);
      window.setTimeout(() => {
        setCopied(false);
      }, 2400);
    } else {
      setCopyFailed(true);
    }
  };

  const handleResetSummary = () => {
    setSummary(null);
    setCopied(false);
    setCopyFailed(false);
  };

  const scrollToSection = (sectionId: string) => {
    setMobileMenuOpen(false);
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const fontDisplay = {
    fontFamily: "var(--font-instrument), Georgia, serif",
  } as const;
  const fontBody = {
    fontFamily: "var(--font-dm-sans), sans-serif",
  } as const;
  const fontMono = {
    fontFamily: "var(--font-mono), monospace",
  } as const;

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="min-h-screen w-full overflow-x-clip bg-[#F7F5F0] text-[#1B2A38] selection:bg-[#1B2A38] selection:text-[#F7F5F0]"
        style={fontBody}
      >
        {/* Sticky Minimal Navbar */}
        <header className="sticky top-0 z-40 w-full border-b border-[#DDD4C6]/90 bg-[#F7F5F0]/92 backdrop-blur-md">
          <div className="mx-auto flex h-[72px] max-w-[1320px] items-center justify-between px-5 sm:px-8 lg:px-12">
            <a
              href="#inicio"
              onClick={(event) => {
                event.preventDefault();
                window.scrollTo({ top: 0, behavior: "smooth" });
                setMobileMenuOpen(false);
              }}
              className="group flex items-baseline gap-2.5 whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5C736C] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F5F0]"
            >
              <span
                className="text-[28px] leading-none tracking-[-0.02em] text-[#1B2A38]"
                style={fontDisplay}
              >
                {CLINIC_INFO.name}
              </span>
              <span
                className="hidden text-[10px] uppercase tracking-[0.2em] text-[#5C736C] sm:inline"
                style={fontMono}
              >
                Lince
              </span>
            </a>

            <nav
              aria-label="Navegación principal"
              className="hidden items-center gap-9 md:flex"
            >
              {[
                { label: "Especialidades", id: "especialidades" },
                { label: "Agenda", id: "agenda" },
                { label: "Ubicación", id: "ubicacion" },
              ].map((link) => (
                <a
                  key={link.id}
                  href={`#${link.id}`}
                  onClick={(event) => {
                    event.preventDefault();
                    scrollToSection(link.id);
                  }}
                  className="text-[13px] font-medium tracking-[0.01em] text-[#1B2A38]/75 transition-colors hover:text-[#1B2A38]"
                >
                  {link.label}
                </a>
              ))}
            </nav>

            <div className="flex items-center gap-3">
              <a
                href="#agenda"
                onClick={(event) => {
                  event.preventDefault();
                  scrollToSection("agenda");
                }}
                className="hidden items-center gap-2 rounded-full bg-[#1B2A38] px-5 py-2.5 text-[13px] font-medium text-[#F7F5F0] transition-colors hover:bg-[#263A4C] md:inline-flex"
              >
                <span>Solicitar cita</span>
                <ArrowDownRight className="h-3.5 w-3.5" strokeWidth={1.75} />
              </a>

              <button
                type="button"
                aria-label={mobileMenuOpen ? "Cerrar menú" : "Abrir menú"}
                aria-expanded={mobileMenuOpen}
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#DDD4C6] text-[#1B2A38] transition-colors hover:bg-[#EFECE4] md:hidden"
              >
                {mobileMenuOpen ? (
                  <X className="h-4.5 w-4.5" strokeWidth={1.75} />
                ) : (
                  <Menu className="h-4.5 w-4.5" strokeWidth={1.75} />
                )}
              </button>
            </div>
          </div>

          {/* Mobile Drawer */}
          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.28, ease: EASE_CALM }}
                className="overflow-hidden border-t border-[#DDD4C6] bg-[#F7F5F0] md:hidden"
              >
                <div className="space-y-1 px-5 py-5">
                  {[
                    { label: "Especialidades", id: "especialidades" },
                    { label: "Agenda", id: "agenda" },
                    { label: "Ubicación", id: "ubicacion" },
                  ].map((link) => (
                    <a
                      key={link.id}
                      href={`#${link.id}`}
                      onClick={(event) => {
                        event.preventDefault();
                        scrollToSection(link.id);
                      }}
                      className="flex items-center justify-between border-b border-[#DDD4C6]/60 py-3.5 text-[15px] font-medium text-[#1B2A38]"
                    >
                      <span>{link.label}</span>
                      <ArrowRight
                        className="h-4 w-4 text-[#5C736C]"
                        strokeWidth={1.5}
                      />
                    </a>
                  ))}

                  <div className="pt-4">
                    <a
                      href="#agenda"
                      onClick={(event) => {
                        event.preventDefault();
                        scrollToSection("agenda");
                      }}
                      className="flex w-full items-center justify-center gap-2 rounded-full bg-[#1B2A38] px-5 py-3 text-[14px] font-medium text-[#F7F5F0]"
                    >
                      <span>Solicitar cita</span>
                      <ArrowDownRight className="h-4 w-4" strokeWidth={1.75} />
                    </a>
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#1B2A38]/70">
                      <a
                        href={CLINIC_INFO.phones[0].href}
                        className="inline-flex items-center gap-1.5 hover:text-[#1B2A38]"
                      >
                        <Phone className="h-3.5 w-3.5 text-[#5C736C]" />
                        {CLINIC_INFO.phones[0].display}
                      </a>
                      <span style={fontMono} className="text-[11px]">
                        Lince, Lima
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </header>

        {/* Hero Section */}
        <section
          id="inicio"
          className="mx-auto max-w-[1320px] px-5 pb-16 pt-10 sm:px-8 sm:pt-14 lg:px-12 lg:pb-24 lg:pt-16"
        >
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: EASE_CALM }}
            className="mb-8 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-[#DDD4C6] pb-4"
          >
            <p
              className="text-[11px] uppercase tracking-[0.18em] text-[#4C615A]"
              style={fontMono}
            >
              Jr. Francisco Lazo 1885 · Lince, Lima
            </p>
            <p
              className="text-[11px] uppercase tracking-[0.18em] text-[#1B2A38]/65"
              style={fontMono}
            >
              Clínica Odontológica · 12 especialidades
            </p>
          </motion.div>

          <div className="grid grid-cols-1 items-end gap-8 lg:grid-cols-12 lg:gap-12">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: EASE_CALM, delay: 0.05 }}
              className="min-w-0 lg:col-span-8"
            >
              <h1
                className="text-[clamp(2.55rem,6vw,5.25rem)] font-normal leading-[0.99] tracking-[-0.02em] text-[#1B2A38]"
                style={fontDisplay}
              >
                Odontología{" "}
                <span className="italic text-[#465C56]">clara y serena</span> en
                el corazón de Lince
              </h1>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: EASE_CALM, delay: 0.14 }}
              className="flex min-w-0 flex-col gap-6 lg:col-span-4 lg:pb-2"
            >
              <p className="max-w-md text-[15px] leading-[1.68] text-[#1B2A38]/78 sm:text-[16px]">
                Atención dental ordenada y transparente en un solo lugar: desde
                prevención y odontopediatría hasta rehabilitación oral, estética
                e implantes.
              </p>

              <div className="flex flex-wrap items-center gap-4">
                <a
                  href="#agenda"
                  onClick={(event) => {
                    event.preventDefault();
                    scrollToSection("agenda");
                  }}
                  className="inline-flex items-center gap-2.5 rounded-full bg-[#1B2A38] px-6 py-3 text-[14px] font-medium text-[#F7F5F0] transition-colors hover:bg-[#263A4C]"
                >
                  <span>Agendar evaluación</span>
                  <ArrowDownRight className="h-4 w-4" strokeWidth={1.75} />
                </a>

                <a
                  href="#especialidades"
                  onClick={(event) => {
                    event.preventDefault();
                    scrollToSection("especialidades");
                  }}
                  className="inline-flex items-center gap-1.5 border-b border-[#1B2A38]/35 pb-0.5 text-[14px] font-medium text-[#1B2A38] transition-colors hover:border-[#1B2A38]"
                >
                  <span>Ver especialidades</span>
                </a>
              </div>
            </motion.div>
          </div>

          {/* Architectural Hero Photograph */}
          <motion.figure
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: EASE_CALM, delay: 0.22 }}
            className="mt-10 overflow-hidden rounded-[6px] border border-[#DDD4C6] bg-[#EAE4DA] sm:mt-12"
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden sm:aspect-[16/9]">
              <img
                src={CLINIC_INFO.heroImage}
                alt="Consultorio dental sereno con luz natural, madera cálida y acabados neutros"
                className="h-full w-full object-cover object-center"
                loading="eager"
              />
            </div>
            <figcaption className="flex flex-col gap-3 border-t border-[#DDD4C6] bg-[#FAF8F4] px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7">
              <p className="text-[13px] text-[#1B2A38]/75">
                Ambiente tranquilo diseñado para evaluaciones claras y
                tratamientos por especialidad.
              </p>
              <div
                className="flex flex-wrap items-center gap-x-6 gap-y-1 text-[11px] uppercase tracking-[0.14em] text-[#4C615A]"
                style={fontMono}
              >
                <span>Previa cita</span>
                <span aria-hidden="true" className="text-[#DDD4C6]">
                  /
                </span>
                <a
                  href={CLINIC_INFO.phones[0].href}
                  className="text-[#1B2A38] underline-offset-4 hover:underline"
                >
                  {CLINIC_INFO.phones[0].display}
                </a>
              </div>
            </figcaption>
          </motion.figure>

          {/* Calm Metric Strip */}
          <div className="mt-8 grid grid-cols-1 divide-y divide-[#DDD4C6] border-y border-[#DDD4C6] sm:mt-10 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            <div className="py-5 sm:pr-6">
              <p
                className="text-[30px] leading-none text-[#1B2A38] sm:text-[34px]"
                style={fontDisplay}
              >
                12 especialidades
              </p>
              <p className="mt-2 text-[13px] text-[#1B2A38]/70">
                Catálogo clínico completo para adultos, niñas y niños.
              </p>
            </div>
            <div className="py-5 sm:px-6">
              <p
                className="text-[30px] leading-none text-[#1B2A38] sm:text-[34px]"
                style={fontDisplay}
              >
                4 áreas clínicas
              </p>
              <p className="mt-2 text-[13px] text-[#1B2A38]/70">
                Estética, rehabilitación, prevención y cuidado infantil u
                ortodoncia.
              </p>
            </div>
            <div className="py-5 sm:pl-6">
              <p
                className="text-[30px] leading-none text-[#1B2A38] sm:text-[34px]"
                style={fontDisplay}
              >
                Lince, Lima
              </p>
              <p className="mt-2 text-[13px] text-[#1B2A38]/70">
                Jr. Francisco Lazo 1885 · Coordinación directa de turnos.
              </p>
            </div>
          </div>
        </section>

        {/* Quiet Editorial Pillars */}
        <section className="border-y border-[#DDD4C6] bg-[#EFECE4]/65">
          <div className="mx-auto max-w-[1320px] px-5 py-16 sm:px-8 lg:px-12 lg:py-20">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={REVEAL_TRANSITION}
                className="lg:col-span-4"
              >
                <p
                  className="text-[11px] uppercase tracking-[0.18em] text-[#4C615A]"
                  style={fontMono}
                >
                  Criterio clínico
                </p>
                <h2
                  className="mt-3 text-[clamp(2rem,3.4vw,2.75rem)] font-normal leading-[1.08] tracking-[-0.015em] text-[#1B2A38]"
                  style={fontDisplay}
                >
                  Claridad antes, calma durante y seguimiento después
                </h2>
              </motion.div>

              <div className="grid grid-cols-1 gap-8 sm:grid-cols-3 lg:col-span-8">
                {PILLARS.map((pillar, idx) => (
                  <motion.div
                    key={pillar.number}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{
                      ...REVEAL_TRANSITION,
                      delay: idx * 0.08,
                    }}
                    className="border-t border-[#1B2A38]/18 pt-5"
                  >
                    <span
                      className="text-[11px] tracking-[0.14em] text-[#4C615A]"
                      style={fontMono}
                    >
                      {pillar.number}
                    </span>
                    <h3
                      className="mt-3 text-[24px] leading-[1.15] text-[#1B2A38]"
                      style={fontDisplay}
                    >
                      {pillar.title}
                    </h3>
                    <p className="mt-3 text-[14px] leading-[1.65] text-[#1B2A38]/75">
                      {pillar.description}
                    </p>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Specialty Directory */}
        <section
          id="especialidades"
          className="scroll-mt-24 mx-auto max-w-[1320px] px-5 py-20 sm:px-8 lg:px-12 lg:py-28"
        >
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={REVEAL_TRANSITION}
            className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between"
          >
            <div className="max-w-2xl">
              <p
                className="text-[11px] uppercase tracking-[0.18em] text-[#4C615A]"
                style={fontMono}
              >
                Directorio de especialidades
              </p>
              <h2
                className="mt-3 text-[clamp(2.2rem,4vw,3.35rem)] font-normal leading-[1.06] tracking-[-0.015em] text-[#1B2A38]"
                style={fontDisplay}
              >
                Tratamientos organizados por necesidad
              </h2>
              <p className="mt-4 max-w-xl text-[15px] leading-[1.68] text-[#1B2A38]/75">
                Explora las 12 especialidades disponibles en Climedent y
                pre-selecciona el motivo de consulta directamente en el módulo
                de agenda.
              </p>
            </div>

            <p
              className="text-[11px] uppercase tracking-[0.14em] text-[#1B2A38]/60"
              style={fontMono}
            >
              Mostrando {filteredServices.length} de {SERVICES.length}
            </p>
          </motion.div>

          {/* Category Filter Tabs */}
          <div
            role="tablist"
            aria-label="Filtrar especialidades por categoría"
            className="mt-10 flex flex-wrap gap-2 border-b border-[#DDD4C6] pb-5"
          >
            {CATEGORIES.map((category) => {
              const isActive = activeFilter === category;
              return (
                <button
                  key={category}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  onClick={() => setActiveFilter(category)}
                  className={`relative rounded-full px-4 py-2 text-[13px] font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5C736C] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F5F0] ${
                    isActive
                      ? "text-[#F7F5F0]"
                      : "border border-[#DDD4C6] bg-[#FAF8F4] text-[#1B2A38]/80 hover:border-[#1B2A38]/35 hover:text-[#1B2A38]"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="climedent-active-filter"
                      transition={{
                        type: "spring",
                        stiffness: 380,
                        damping: 32,
                      }}
                      className="absolute inset-0 rounded-full bg-[#1B2A38]"
                    />
                  )}
                  <span className="relative z-10 inline-flex items-center gap-2">
                    <span>{category}</span>
                    <span
                      style={fontMono}
                      className={`text-[10px] ${
                        isActive ? "text-[#DDD4C6]" : "text-[#4C615A]"
                      }`}
                    >
                      {categoryCounts[category]}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          {/* Service Cards Grid */}
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {filteredServices.map((service) => {
                const Icon = service.icon;
                const isPreselected = selectedService.id === service.id;
                return (
                  <motion.article
                    key={service.id}
                    layout
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.32, ease: EASE_CALM }}
                    className={`group flex h-full flex-col justify-between rounded-[6px] border p-6 transition-colors ${
                      isPreselected
                        ? "border-[#5C736C] bg-[#FAF8F4] ring-1 ring-[#5C736C]/25"
                        : "border-[#DDD4C6] bg-[#FAF8F4] hover:border-[#1B2A38]/35"
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-4">
                        <div
                          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border transition-colors ${
                            isPreselected
                              ? "border-[#5C736C] bg-[#5C736C] text-[#F7F5F0]"
                              : "border-[#DDD4C6] bg-[#F7F5F0] text-[#465C56] group-hover:border-[#5C736C]/60"
                          }`}
                        >
                          <Icon className="h-5 w-5" strokeWidth={1.5} />
                        </div>

                        <div className="text-right">
                          <span
                            className="block text-[10px] uppercase tracking-[0.16em] text-[#4C615A]"
                            style={fontMono}
                          >
                            {service.index} · {service.category}
                          </span>
                          <span
                            className="mt-1 inline-flex items-center gap-1 text-[11px] text-[#1B2A38]/65"
                            style={fontMono}
                          >
                            <Clock className="h-3 w-3" strokeWidth={1.75} />
                            {service.duration}
                          </span>
                        </div>
                      </div>

                      <h3
                        className="mt-6 text-[26px] font-normal leading-[1.12] tracking-[-0.01em] text-[#1B2A38]"
                        style={fontDisplay}
                      >
                        {service.name}
                      </h3>
                      <p className="mt-2.5 text-[14px] leading-[1.64] text-[#1B2A38]/74">
                        {service.description}
                      </p>
                    </div>

                    <div className="mt-6 flex items-center justify-between border-t border-[#DDD4C6]/80 pt-4">
                      <button
                        type="button"
                        onClick={() => handlePreselectService(service)}
                        className="inline-flex w-full items-center justify-between gap-2 text-left text-[13px] font-medium text-[#1B2A38] transition-colors hover:text-[#465C56] focus:outline-none focus-visible:underline"
                      >
                        <span>
                          {isPreselected
                            ? "Pre-seleccionada en agenda"
                            : "Pre-seleccionar en agenda"}
                        </span>
                        {isPreselected ? (
                          <Check
                            className="h-4 w-4 shrink-0 text-[#5C736C]"
                            strokeWidth={2}
                          />
                        ) : (
                          <ArrowRight
                            className="h-4 w-4 shrink-0 text-[#5C736C] transition-transform group-hover:translate-x-0.5"
                            strokeWidth={1.75}
                          />
                        )}
                      </button>
                    </div>
                  </motion.article>
                );
              })}
            </AnimatePresence>
          </div>

          <p className="mt-6 text-[12px] text-[#1B2A38]/60">
            * Los tiempos mostrados son referenciales; la duración y el plan
            exacto se confirman tras la evaluación presencial en Lince.
          </p>
        </section>

        {/* Interactive Appointment Triage & Booking Simulator */}
        <section
          id="agenda"
          className="scroll-mt-24 border-y border-[#DDD4C6] bg-[#EFECE4]/70 py-20 lg:py-28"
        >
          <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={REVEAL_TRANSITION}
              className="mb-10 max-w-2xl lg:mb-12"
            >
              <p
                className="text-[11px] uppercase tracking-[0.18em] text-[#4C615A]"
                style={fontMono}
              >
                Triaje y solicitud guiada · Muestra interactiva
              </p>
              <h2
                className="mt-3 text-[clamp(2.2rem,4vw,3.35rem)] font-normal leading-[1.06] tracking-[-0.015em] text-[#1B2A38]"
                style={fontDisplay}
              >
                Prepara tu solicitud de cita en pocos pasos
              </h2>
              <p className="mt-4 text-[15px] leading-[1.68] text-[#1B2A38]/76">
                Elige el área clínica, tu turno preferido y tus datos para
                generar una ficha lista para compartir y confirmar con la
                clínica.
              </p>
            </motion.div>

            <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
              {/* Left Form */}
              <form
                onSubmit={handleSubmit}
                noValidate
                className="min-w-0 rounded-[6px] border border-[#DDD4C6] bg-[#FAF8F4] p-6 sm:p-8 lg:col-span-7"
              >
                {/* Step 1: Specialty Category */}
                <fieldset>
                  <legend className="flex items-baseline gap-2.5 text-[14px] font-semibold text-[#1B2A38]">
                    <span
                      className="text-[11px] font-normal tracking-[0.14em] text-[#4C615A]"
                      style={fontMono}
                    >
                      01
                    </span>
                    <span>Categoría de especialidad</span>
                  </legend>
                  <div className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {BOOKABLE_CATEGORIES.map((category) => {
                      const active = selectedCategory === category;
                      return (
                        <button
                          key={category}
                          type="button"
                          onClick={() => handleCategoryChange(category)}
                          className={`flex items-center justify-between rounded-[4px] border px-4 py-3 text-left text-[13.5px] font-medium transition-colors ${
                            active
                              ? "border-[#1B2A38] bg-[#1B2A38] text-[#F7F5F0]"
                              : "border-[#DDD4C6] bg-[#F7F5F0] text-[#1B2A38]/85 hover:border-[#5C736C]"
                          }`}
                        >
                          <span>{category}</span>
                          <span
                            style={fontMono}
                            className={`text-[10px] ${
                              active ? "text-[#DDD4C6]" : "text-[#4C615A]"
                            }`}
                          >
                            {categoryCounts[category]}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Specific Treatment within Category */}
                  <div className="mt-4">
                    <p
                      className="mb-2 text-[11px] uppercase tracking-[0.14em] text-[#1B2A38]/65"
                      style={fontMono}
                    >
                      Tratamiento sugerido
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {categoryServices.map((service) => {
                        const isSelected = selectedService.id === service.id;
                        return (
                          <button
                            key={service.id}
                            type="button"
                            onClick={() => {
                              setSelectedServiceId(service.id);
                              setSummary(null);
                              setCopied(false);
                              setCopyFailed(false);
                            }}
                            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[12.5px] transition-colors ${
                              isSelected
                                ? "border-[#5C736C] bg-[#5C736C] text-[#F7F5F0]"
                                : "border-[#DDD4C6] bg-[#FAF8F4] text-[#1B2A38]/80 hover:border-[#1B2A38]/40"
                            }`}
                          >
                            {isSelected && (
                              <Check className="h-3 w-3" strokeWidth={2.25} />
                            )}
                            <span>{service.name}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </fieldset>

                {/* Step 2: Shift */}
                <fieldset className="mt-8 border-t border-[#DDD4C6]/80 pt-7">
                  <legend className="flex items-baseline gap-2.5 text-[14px] font-semibold text-[#1B2A38]">
                    <span
                      className="text-[11px] font-normal tracking-[0.14em] text-[#4C615A]"
                      style={fontMono}
                    >
                      02
                    </span>
                    <span>Turno preferido</span>
                  </legend>
                  <div className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                    {SHIFTS.map((shift) => {
                      const active = selectedShift === shift.label;
                      return (
                        <button
                          key={shift.label}
                          type="button"
                          onClick={() => {
                            setSelectedShift(shift.label);
                            setSummary(null);
                            setCopied(false);
                            setCopyFailed(false);
                          }}
                          className={`flex flex-col items-start rounded-[4px] border p-3.5 text-left transition-colors ${
                            active
                              ? "border-[#1B2A38] bg-[#1B2A38] text-[#F7F5F0]"
                              : "border-[#DDD4C6] bg-[#F7F5F0] text-[#1B2A38] hover:border-[#5C736C]"
                          }`}
                        >
                          <span className="text-[14px] font-medium">
                            {shift.label}
                          </span>
                          <span
                            style={fontMono}
                            className={`mt-1 text-[11px] ${
                              active ? "text-[#DDD4C6]" : "text-[#4C615A]"
                            }`}
                          >
                            {shift.hours}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  <p className="mt-2.5 text-[12px] text-[#1B2A38]/60">
                    Franjas referenciales. La hora exacta se coordina al
                    confirmar tu solicitud.
                  </p>
                </fieldset>

                {/* Step 3: Patient Type */}
                <fieldset className="mt-8 border-t border-[#DDD4C6]/80 pt-7">
                  <legend className="flex items-baseline gap-2.5 text-[14px] font-semibold text-[#1B2A38]">
                    <span
                      className="text-[11px] font-normal tracking-[0.14em] text-[#4C615A]"
                      style={fontMono}
                    >
                      03
                    </span>
                    <span>Tipo de paciente</span>
                  </legend>
                  <div className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {(["Primera evaluación", "Control"] as const).map(
                      (type) => {
                        const active = patientType === type;
                        return (
                          <button
                            key={type}
                            type="button"
                            onClick={() => {
                              setPatientType(type);
                              setSummary(null);
                              setCopied(false);
                              setCopyFailed(false);
                            }}
                            className={`flex items-center gap-3 rounded-[4px] border px-4 py-3 text-left transition-colors ${
                              active
                                ? "border-[#5C736C] bg-[#5C736C]/12 text-[#1B2A38]"
                                : "border-[#DDD4C6] bg-[#F7F5F0] text-[#1B2A38]/80 hover:border-[#1B2A38]/35"
                            }`}
                          >
                            <span
                              className={`flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full border ${
                                active
                                  ? "border-[#5C736C] bg-[#5C736C]"
                                  : "border-[#1B2A38]/30"
                              }`}
                            >
                              {active && (
                                <Check
                                  className="h-3 w-3 text-[#F7F5F0]"
                                  strokeWidth={2.5}
                                />
                              )}
                            </span>
                            <span className="text-[13.5px] font-medium">
                              {type}
                            </span>
                          </button>
                        );
                      }
                    )}
                  </div>
                </fieldset>

                {/* Step 4: Contact Details */}
                <fieldset className="mt-8 border-t border-[#DDD4C6]/80 pt-7">
                  <legend className="flex items-baseline gap-2.5 text-[14px] font-semibold text-[#1B2A38]">
                    <span
                      className="text-[11px] font-normal tracking-[0.14em] text-[#4C615A]"
                      style={fontMono}
                    >
                      04
                    </span>
                    <span>Datos del paciente</span>
                  </legend>

                  <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="min-w-0">
                      <label
                        htmlFor="climedent-patient-name"
                        className="mb-1.5 block text-[12px] font-medium text-[#1B2A38]/80"
                      >
                        Nombre completo *
                      </label>
                      <input
                        id="climedent-patient-name"
                        type="text"
                        value={patientName}
                        onChange={(event) => {
                          setPatientName(event.target.value);
                          if (formError) setFormError(null);
                        }}
                        placeholder="Ej. Valeria Paredes"
                        className="w-full rounded-[4px] border border-[#DDD4C6] bg-[#F7F5F0] px-3.5 py-2.5 text-[14px] text-[#1B2A38] placeholder:text-[#1B2A38]/35 focus:border-[#5C736C] focus:outline-none focus:ring-2 focus:ring-[#5C736C]/20"
                      />
                    </div>

                    <div className="min-w-0">
                      <label
                        htmlFor="climedent-contact"
                        className="mb-1.5 block text-[12px] font-medium text-[#1B2A38]/80"
                      >
                        Teléfono o correo *
                      </label>
                      <input
                        id="climedent-contact"
                        type="text"
                        value={contact}
                        onChange={(event) => {
                          setContact(event.target.value);
                          if (formError) setFormError(null);
                        }}
                        placeholder="Ej. 999 000 000 o correo"
                        className="w-full rounded-[4px] border border-[#DDD4C6] bg-[#F7F5F0] px-3.5 py-2.5 text-[14px] text-[#1B2A38] placeholder:text-[#1B2A38]/35 focus:border-[#5C736C] focus:outline-none focus:ring-2 focus:ring-[#5C736C]/20"
                      />
                    </div>
                  </div>

                  <div className="mt-4">
                    <label
                      htmlFor="climedent-notes"
                      className="mb-1.5 block text-[12px] font-medium text-[#1B2A38]/80"
                    >
                      Motivo breve{" "}
                      <span className="font-normal text-[#1B2A38]/55">
                        (opcional)
                      </span>
                    </label>
                    <textarea
                      id="climedent-notes"
                      rows={2}
                      value={notes}
                      onChange={(event) => setNotes(event.target.value)}
                      placeholder="Cuéntanos si presentas alguna molestia o buscas una evaluación general."
                      className="w-full resize-none rounded-[4px] border border-[#DDD4C6] bg-[#F7F5F0] px-3.5 py-2.5 text-[14px] text-[#1B2A38] placeholder:text-[#1B2A38]/35 focus:border-[#5C736C] focus:outline-none focus:ring-2 focus:ring-[#5C736C]/20"
                    />
                  </div>
                </fieldset>

                {formError && (
                  <p
                    role="alert"
                    className="mt-5 rounded-[4px] border border-[#1B2A38]/20 bg-[#EFECE4] px-3.5 py-2.5 text-[13px] text-[#1B2A38]"
                  >
                    {formError}
                  </p>
                )}

                <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2.5 rounded-full bg-[#1B2A38] px-6 py-3.5 text-[14px] font-medium text-[#F7F5F0] transition-colors hover:bg-[#263A4C]"
                  >
                    <Calendar className="h-4 w-4" strokeWidth={1.75} />
                    <span>Generar resumen de solicitud</span>
                  </button>

                  <span className="text-[12px] text-[#1B2A38]/60">
                    Sin envío automático ni cobros.
                  </span>
                </div>
              </form>

              {/* Right Summary Card */}
              <div className="min-w-0 lg:sticky lg:top-24 lg:col-span-5">
                <div className="overflow-hidden rounded-[6px] bg-[#1B2A38] text-[#F7F5F0]">
                  <div className="border-b border-[#F7F5F0]/12 px-6 py-5 sm:px-7">
                    <div className="flex items-center justify-between gap-4">
                      <span
                        className="text-[10px] uppercase tracking-[0.2em] text-[#DDD4C6]"
                        style={fontMono}
                      >
                        {summary
                          ? "Solicitud lista para confirmar"
                          : "Vista previa de cita"}
                      </span>
                      <ShieldCheck
                        className="h-4 w-4 shrink-0 text-[#9FB4AD]"
                        strokeWidth={1.6}
                      />
                    </div>
                  </div>

                  <AnimatePresence mode="wait">
                    {summary ? (
                      <motion.div
                        key={summary.code}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.3, ease: EASE_CALM }}
                        className="p-6 sm:p-7"
                      >
                        <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[#F7F5F0]/14 pb-5">
                          <div>
                            <p
                              className="text-[10px] uppercase tracking-[0.16em] text-[#9FB4AD]"
                              style={fontMono}
                            >
                              Código de referencia
                            </p>
                            <p
                              className="mt-1 text-[28px] tracking-[0.04em] text-[#F7F5F0]"
                              style={fontMono}
                            >
                              {summary.code}
                            </p>
                          </div>
                          <span className="rounded-full border border-[#9FB4AD]/40 bg-[#5C736C]/28 px-3 py-1 text-[11px] font-medium text-[#EFECE4]">
                            Demo
                          </span>
                        </div>

                        <dl className="mt-5 space-y-3.5 text-[13.5px]">
                          <div className="flex items-start justify-between gap-4">
                            <dt className="text-[#DDD4C6]/75">Paciente</dt>
                            <dd className="min-w-0 break-words text-right font-medium text-[#F7F5F0]">
                              {summary.patientName}
                            </dd>
                          </div>
                          <div className="flex items-start justify-between gap-4">
                            <dt className="text-[#DDD4C6]/75">Contacto</dt>
                            <dd className="min-w-0 break-all text-right font-medium text-[#F7F5F0]">
                              {summary.contact}
                            </dd>
                          </div>
                          <div className="flex items-start justify-between gap-4">
                            <dt className="text-[#DDD4C6]/75">Área</dt>
                            <dd className="text-right font-medium text-[#F7F5F0]">
                              {summary.category}
                            </dd>
                          </div>
                          <div className="flex items-start justify-between gap-4">
                            <dt className="text-[#DDD4C6]/75">Especialidad</dt>
                            <dd className="text-right font-medium text-[#F7F5F0]">
                              {summary.serviceName}
                            </dd>
                          </div>
                          <div className="flex items-start justify-between gap-4">
                            <dt className="text-[#DDD4C6]/75">Consulta</dt>
                            <dd className="text-right font-medium text-[#F7F5F0]">
                              {summary.patientType}
                            </dd>
                          </div>
                          <div className="flex items-start justify-between gap-4">
                            <dt className="text-[#DDD4C6]/75">Turno</dt>
                            <dd className="text-right font-medium text-[#F7F5F0]">
                              {summary.shift} · {summary.shiftHours}
                            </dd>
                          </div>
                          <div className="flex items-start justify-between gap-4">
                            <dt className="text-[#DDD4C6]/75">Sede</dt>
                            <dd className="text-right font-medium text-[#F7F5F0]">
                              Jr. Francisco Lazo 1885, Lince
                            </dd>
                          </div>
                          {summary.notes && (
                            <div className="border-t border-[#F7F5F0]/12 pt-3">
                              <dt className="text-[11px] uppercase tracking-[0.12em] text-[#9FB4AD]">
                                Nota del paciente
                              </dt>
                              <dd className="mt-1.5 break-words text-[13px] leading-[1.55] text-[#F7F5F0]/90">
                                {summary.notes}
                              </dd>
                            </div>
                          )}
                        </dl>

                        <div className="mt-6 space-y-2.5">
                          <button
                            type="button"
                            onClick={handleCopySummary}
                            className="flex w-full items-center justify-center gap-2 rounded-full bg-[#F7F5F0] px-5 py-3 text-[13.5px] font-medium text-[#1B2A38] transition-colors hover:bg-[#DDD4C6]"
                          >
                            {copied ? (
                              <>
                                <Check
                                  className="h-4 w-4 text-[#465C56]"
                                  strokeWidth={2.2}
                                />
                                <span>Resumen copiado</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-4 w-4" strokeWidth={1.75} />
                                <span>
                                  Copiar resumen para WhatsApp / teléfono
                                </span>
                              </>
                            )}
                          </button>

                          {copyFailed && (
                            <p className="text-center text-[12px] text-[#DDD4C6]">
                              No se pudo copiar automáticamente; selecciona los
                              datos o llama directamente.
                            </p>
                          )}

                          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                            <a
                              href={CLINIC_INFO.phones[0].href}
                              className="inline-flex items-center justify-center gap-2 rounded-full border border-[#F7F5F0]/25 px-4 py-2.5 text-[12.5px] font-medium text-[#F7F5F0] transition-colors hover:bg-[#F7F5F0]/10"
                            >
                              <Phone className="h-3.5 w-3.5" />
                              <span>992 843 591</span>
                            </a>
                            <button
                              type="button"
                              onClick={handleResetSummary}
                              className="inline-flex items-center justify-center gap-2 rounded-full border border-[#F7F5F0]/25 px-4 py-2.5 text-[12.5px] font-medium text-[#DDD4C6] transition-colors hover:bg-[#F7F5F0]/10 hover:text-[#F7F5F0]"
                            >
                              <RotateCcw className="h-3.5 w-3.5" />
                              <span>Editar datos</span>
                            </button>
                          </div>
                        </div>

                        <p className="mt-5 border-t border-[#F7F5F0]/12 pt-4 text-[12px] leading-[1.6] text-[#DDD4C6]/80">
                          Solicitud demostrativa: no genera una reserva
                          automática. Confirma tu horario llamando al{" "}
                          <a
                            href={CLINIC_INFO.phones[0].href}
                            className="text-[#F7F5F0] underline underline-offset-4"
                          >
                            {CLINIC_INFO.phones[0].display}
                          </a>{" "}
                          o escribiendo a{" "}
                          <a
                            href={`mailto:${CLINIC_INFO.email}`}
                            className="break-all text-[#F7F5F0] underline underline-offset-4"
                          >
                            {CLINIC_INFO.email}
                          </a>
                          .
                        </p>
                      </motion.div>
                    ) : (
                      <motion.div
                        key="preview"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        className="p-6 sm:p-7"
                      >
                        <h3
                          className="text-[30px] font-normal leading-[1.1] text-[#F7F5F0]"
                          style={fontDisplay}
                        >
                          {selectedService.name}
                        </h3>
                        <p className="mt-2 text-[13.5px] leading-[1.6] text-[#DDD4C6]/85">
                          {selectedService.description}
                        </p>

                        <dl className="mt-6 space-y-3 border-t border-[#F7F5F0]/12 pt-5 text-[13.5px]">
                          <div className="flex items-center justify-between gap-4">
                            <dt className="text-[#DDD4C6]/75">Área clínica</dt>
                            <dd className="font-medium text-[#F7F5F0]">
                              {selectedCategory}
                            </dd>
                          </div>
                          <div className="flex items-center justify-between gap-4">
                            <dt className="text-[#DDD4C6]/75">Tipo de cita</dt>
                            <dd className="font-medium text-[#F7F5F0]">
                              {patientType}
                            </dd>
                          </div>
                          <div className="flex items-center justify-between gap-4">
                            <dt className="text-[#DDD4C6]/75">Turno elegido</dt>
                            <dd className="text-right font-medium text-[#F7F5F0]">
                              {selectedShift} ({selectedShiftMeta.hours})
                            </dd>
                          </div>
                          <div className="flex items-center justify-between gap-4">
                            <dt className="text-[#DDD4C6]/75">
                              Duración ref.
                            </dt>
                            <dd
                              style={fontMono}
                              className="text-[12px] text-[#9FB4AD]"
                            >
                              {selectedService.duration}
                            </dd>
                          </div>
                          <div className="flex items-start justify-between gap-4">
                            <dt className="text-[#DDD4C6]/75">Dirección</dt>
                            <dd className="text-right text-[#F7F5F0]/90">
                              Jr. Francisco Lazo 1885, Lince
                            </dd>
                          </div>
                        </dl>

                        <div className="mt-6 rounded-[4px] border border-[#F7F5F0]/14 bg-[#F7F5F0]/6 p-4 text-[12px] leading-[1.6] text-[#DDD4C6]/85">
                          Completa tu nombre y contacto para emitir una ficha de
                          solicitud demostrativa lista para confirmar al{" "}
                          <span className="font-medium text-[#F7F5F0]">
                            {CLINIC_INFO.phones[0].display}
                          </span>
                          .
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Address & Contact Strip */}
        <section
          id="ubicacion"
          className="scroll-mt-24 mx-auto max-w-[1320px] px-5 py-20 sm:px-8 lg:px-12 lg:py-24"
        >
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={REVEAL_TRANSITION}
            className="grid grid-cols-1 divide-y divide-[#DDD4C6] overflow-hidden rounded-[6px] border border-[#DDD4C6] bg-[#FAF8F4] md:grid-cols-3 md:divide-x md:divide-y-0"
          >
            {/* Address */}
            <div className="min-w-0 p-6 sm:p-8">
              <div className="flex items-center gap-2.5 text-[#4C615A]">
                <MapPin className="h-4.5 w-4.5 shrink-0" strokeWidth={1.6} />
                <span
                  className="text-[11px] uppercase tracking-[0.16em]"
                  style={fontMono}
                >
                  Ubicación
                </span>
              </div>
              <h3
                className="mt-4 text-[26px] font-normal leading-[1.15] text-[#1B2A38]"
                style={fontDisplay}
              >
                Jr. Francisco Lazo 1885
              </h3>
              <p className="mt-1.5 text-[14px] text-[#1B2A38]/75">
                Lince, Lima · Atención previa cita
              </p>
            </div>

            {/* Phones */}
            <div className="min-w-0 p-6 sm:p-8">
              <div className="flex items-center gap-2.5 text-[#4C615A]">
                <Phone className="h-4.5 w-4.5 shrink-0" strokeWidth={1.6} />
                <span
                  className="text-[11px] uppercase tracking-[0.16em]"
                  style={fontMono}
                >
                  Teléfonos de citas
                </span>
              </div>
              <div className="mt-4 flex flex-col gap-1.5">
                {CLINIC_INFO.phones.map((phone) => (
                  <a
                    key={phone.href}
                    href={phone.href}
                    className="w-fit text-[26px] leading-[1.15] text-[#1B2A38] transition-colors hover:text-[#465C56]"
                    style={fontDisplay}
                  >
                    {phone.display}
                  </a>
                ))}
              </div>
              <p className="mt-2 text-[13px] text-[#1B2A38]/65">
                Llamada directa o coordinación por mensaje.
              </p>
            </div>

            {/* Email & Original Site */}
            <div className="min-w-0 p-6 sm:p-8">
              <div className="flex items-center gap-2.5 text-[#4C615A]">
                <Mail className="h-4.5 w-4.5 shrink-0" strokeWidth={1.6} />
                <span
                  className="text-[11px] uppercase tracking-[0.16em]"
                  style={fontMono}
                >
                  Correo y web actual
                </span>
              </div>
              <a
                href={`mailto:${CLINIC_INFO.email}`}
                className="mt-4 block break-all text-[21px] leading-[1.25] text-[#1B2A38] underline decoration-[#DDD4C6] underline-offset-4 transition-colors hover:decoration-[#5C736C] sm:text-[23px]"
                style={fontDisplay}
              >
                {CLINIC_INFO.email}
              </a>
              <a
                href={CLINIC_INFO.websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center gap-1.5 text-[13px] text-[#4C615A] transition-colors hover:text-[#1B2A38]"
              >
                <span>{CLINIC_INFO.websiteLabel}</span>
                <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.6} />
              </a>
            </div>
          </motion.div>
        </section>

        {/* Discreet Editorial Footer with pb-24 clearance */}
        <footer className="border-t border-[#DDD4C6] bg-[#EFECE4]/55 pb-24 pt-10">
          <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
            <div className="flex flex-col gap-6 border-b border-[#DDD4C6]/90 pb-8 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <span
                  className="text-[28px] leading-none text-[#1B2A38]"
                  style={fontDisplay}
                >
                  {CLINIC_INFO.name}
                </span>
                <span className="text-[13px] text-[#1B2A38]/65">
                  {CLINIC_INFO.address}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px] text-[#1B2A38]/75">
                <a
                  href="#especialidades"
                  onClick={(event) => {
                    event.preventDefault();
                    scrollToSection("especialidades");
                  }}
                  className="transition-colors hover:text-[#1B2A38]"
                >
                  Especialidades
                </a>
                <a
                  href="#agenda"
                  onClick={(event) => {
                    event.preventDefault();
                    scrollToSection("agenda");
                  }}
                  className="transition-colors hover:text-[#1B2A38]"
                >
                  Agenda
                </a>
                <a
                  href="#ubicacion"
                  onClick={(event) => {
                    event.preventDefault();
                    scrollToSection("ubicacion");
                  }}
                  className="transition-colors hover:text-[#1B2A38]"
                >
                  Ubicación
                </a>
              </div>
            </div>

            <p className="mt-6 text-[12.5px] leading-[1.65] text-[#1B2A38]/68">
              Muestra web inicial preparada para Climedent (Lince) · ¿Deseas la
              versión completa con mayor diseño, animaciones e impacto? Escribe
              a{" "}
              <a
                href={`mailto:${CLINIC_INFO.sampleContactEmail}`}
                className="break-all font-medium text-[#1B2A38] underline decoration-[#5C736C]/50 underline-offset-4 transition-colors hover:decoration-[#1B2A38]"
              >
                {CLINIC_INFO.sampleContactEmail}
              </a>
            </p>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}
