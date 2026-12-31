"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  Clock,
  Copy,
  FileText,
  Mail,
  MapPin,
  Menu,
  MessageSquare,
  Phone,
  RotateCcw,
  ShieldCheck,
  X,
} from "lucide-react";

type ClientType = "Persona natural" | "Empresa";

type PracticeAreaId =
  | "civil-comercial"
  | "laboral"
  | "arbitraje"
  | "concursal";

type UrgencyLevel =
  | "Consulta preventiva"
  | "Plazo próximo"
  | "Contingencia activa";

interface NavLinkItem {
  readonly href: string;
  readonly label: string;
}

interface PillarItem {
  readonly index: string;
  readonly title: string;
  readonly caption: string;
  readonly description: string;
}

interface LawyerProfile {
  readonly id: string;
  readonly name: string;
  readonly role: string;
  readonly isPartner: boolean;
  readonly photo: string;
  readonly primaryAreaId: PracticeAreaId;
  readonly specialtyLabel: string;
  readonly shortFocus: string;
  readonly summary: string;
  readonly approach: string;
  readonly focusTags: readonly string[];
  readonly responsibilities: readonly string[];
}

interface PracticeAreaItem {
  readonly id: PracticeAreaId;
  readonly index: string;
  readonly code: string;
  readonly title: string;
  readonly shortTitle: string;
  readonly overview: string;
  readonly typicalScope: string;
  readonly deliverables: readonly string[];
  readonly leadLawyerId: string;
}

interface ArticleItem {
  readonly id: string;
  readonly code: string;
  readonly category: string;
  readonly readTime: string;
  readonly title: string;
  readonly subtitle: string;
  readonly referenceNote: string;
  readonly relatedAreaId: PracticeAreaId;
  readonly context: readonly string[];
  readonly keyPoints: readonly {
    readonly heading: string;
    readonly detail: string;
  }[];
  readonly checklist: readonly string[];
}

const STUDIO_NAME = "Estudio Caillaux";
const STUDIO_ADDRESS = "Calle Mar Coral 164, Urb. Neptuno, Santiago de Surco";
const STUDIO_CITY = "Lima, Perú";
const STUDIO_PHONE_DISPLAY = "+51 961 762 888";
const STUDIO_PHONE_HREF = "tel:+51961762888";
const STUDIO_WHATSAPP_NUMBER = "51961762888";
const STUDIO_EMAIL = "recepcion@estudiocaillaux.com";
const STUDIO_WEBSITE_URL = "https://estudiocaillaux.com";
const PROPOSAL_CONTACT_EMAIL = "gatodurmiendo1342@gmail.com";

const LOGO_SRC = "/images/propuestas/real/estudio-caillaux/logo.png";
const EMBLEM_SRC = "/images/propuestas/real/estudio-caillaux/estudio.webp";
const HERO_VIDEO_SRC = "/videos/propuesta-caillaux.mp4";
const HERO_POSTER_SRC = "/images/propuestas/estudio-caillaux.webp";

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

const NAV_ITEMS: readonly NavLinkItem[] = [
  { href: "#la-firma", label: "LA FIRMA" },
  { href: "#equipo", label: "NUESTRO EQUIPO" },
  { href: "#servicios", label: "SERVICIOS" },
  { href: "#articulos", label: "ARTÍCULOS" },
  { href: "#consulta", label: "CONSULTA" },
];

const HERO_RAIL_LINKS: readonly NavLinkItem[] = [
  { href: "#la-firma", label: "LA FIRMA" },
  { href: "#equipo", label: "EQUIPO" },
  { href: "#servicios", label: "4 ÁREAS DE PRÁCTICA" },
  { href: "#contacto", label: "SURCO" },
];

const MANIFESTO_PILLARS: readonly PillarItem[] = [
  {
    index: "01",
    title: "Estrategia procesal",
    caption: "Diagnóstico previo y ruta técnica",
    description:
      "Cada controversia u operación se evalúa sobre evidencia documental y escenarios reales antes de emitir una posición formal, negociar o iniciar acciones.",
  },
  {
    index: "02",
    title: "Confidencialidad absoluta",
    caption: "Reserva desde el primer contacto",
    description:
      "Resguardamos antecedentes societarios, contratos y comunicaciones sensibles con estricta discreción institucional durante todas las etapas del encargo.",
  },
  {
    index: "03",
    title: "Acompañamiento directo de socios",
    caption: "Criterio consistente y trato sobrio",
    description:
      "Quien confía un asunto a la firma mantiene interlocución directa con los abogados responsables del análisis, la negociación y el seguimiento técnico.",
  },
];

const LAWYERS: readonly LawyerProfile[] = [
  {
    id: "jorge-caillaux",
    name: "Jorge Armando Caillaux Morón",
    role: "Socio Fundador",
    isPartner: true,
    photo: "/images/propuestas/real/estudio-caillaux/abog-jorge.webp",
    primaryAreaId: "civil-comercial",
    specialtyLabel: "Derecho Civil y Comercial",
    shortFocus: "Dirección estratégica, negociación corporativa y controversias.",
    summary:
      "Lidera la orientación estratégica del despacho, articulando asesoría corporativa, protección patrimonial y conducción de asuntos de alta reserva para empresas y particulares.",
    approach:
      "Privilegia la lectura serena del conflicto y la prevención contractual antes de exponer al cliente a procesos prolongados.",
    focusTags: [
      "Derecho Civil y Comercial",
      "Asesoría corporativa",
      "Negociación estratégica",
    ],
    responsibilities: [
      "Conducción directa de reuniones de diagnóstico y diseño de ruta legal.",
      "Revisión estratégica de contratos comerciales y reorganizaciones societarias.",
      "Coordinación integral entre áreas cuando el caso involucra múltiples riesgos.",
    ],
  },
  {
    id: "juan-elias",
    name: "Juan Carlos Elías Quispe",
    role: "Abogado Asociado",
    isPartner: false,
    photo: "/images/propuestas/real/estudio-caillaux/abog-juan.webp",
    primaryAreaId: "laboral",
    specialtyLabel: "Derecho Laboral",
    shortFocus: "Cumplimiento laboral, prevención y gestión de contingencias.",
    summary:
      "Acompaña a gerencias y equipos de recursos humanos en el ordenamiento de relaciones laborales, políticas internas y atención técnica de requerimientos administrativos.",
    approach:
      "Combina rigor normativo con soluciones prácticas orientadas a reducir exposición contingente y preservar la continuidad operativa.",
    focusTags: [
      "Derecho Laboral",
      "Cumplimiento preventivo",
      "Auditoría documental",
    ],
    responsibilities: [
      "Evaluación de modalidades contractuales, reglamentos internos y desvinculaciones.",
      "Preparación de descargos y acompañamiento frente a inspecciones laborales.",
      "Asesoría preventiva para directorios ante cambios organizacionales.",
    ],
  },
  {
    id: "sandra-rodriguez",
    name: "Sandra Marylin Rodríguez Paredes",
    role: "Abogada Asociada",
    isPartner: false,
    photo: "/images/propuestas/real/estudio-caillaux/abog-sandra.webp",
    primaryAreaId: "civil-comercial",
    specialtyLabel: "Contratos y Patrimonio",
    shortFocus: "Estructuración contractual, obligaciones y orden patrimonial.",
    summary:
      "Interviene en la elaboración y revisión de acuerdos civiles y mercantiles, cuidando la precisión de cláusulas, garantías y trazabilidad documental.",
    approach:
      "Redacta instrumentos claros y ejecutables que anticipan escenarios de incumplimiento y facilitan una defensa sólida.",
    focusTags: [
      "Contratación civil",
      "Derecho Comercial",
      "Resguardo patrimonial",
    ],
    responsibilities: [
      "Redacción y negociación de contratos de prestación, suministro y arrendamiento.",
      "Saneamiento y ordenamiento de antecedentes para operaciones patrimoniales.",
      "Soporte jurídico continuo en compromisos comerciales de mediana y alta cuantía.",
    ],
  },
  {
    id: "gilmar-garcia",
    name: "Gilmar Alberto García Bustamante",
    role: "Abogado Asociado",
    isPartner: false,
    photo: "/images/propuestas/real/estudio-caillaux/abog-gilmar.webp",
    primaryAreaId: "arbitraje",
    specialtyLabel: "Arbitraje y Concursal",
    shortFocus: "Resolución de disputas, arbitraje comercial y procesos concursales.",
    summary:
      "Participa en la defensa técnica de controversias comerciales, preparación de expedientes arbitrales y estrategias de reestructuración o reconocimiento de créditos.",
    approach:
      "Ordena la prueba y los argumentos desde el origen de la controversia para sostener posiciones rigurosas en sede arbitral o concursal.",
    focusTags: [
      "Arbitraje comercial",
      "Resolución de conflictos",
      "Derecho Concursal",
    ],
    responsibilities: [
      "Elaboración de escritos, matrices de riesgo y estrategia probatoria en arbitrajes.",
      "Análisis de cláusulas compromisorias y mecanismos alternativos de solución.",
      "Acompañamiento técnico a acreedores y deudores en escenarios de insolvencia.",
    ],
  },
];

const PRACTICE_AREAS: readonly PracticeAreaItem[] = [
  {
    id: "civil-comercial",
    index: "01",
    code: "CC-01",
    title: "Derecho Civil y Comercial",
    shortTitle: "Civil y Comercial",
    overview:
      "Estructuración de relaciones contractuales, obligaciones patrimoniales y gobierno comercial para empresas y particulares que necesitan certidumbre jurídica antes de firmar o renegociar.",
    typicalScope:
      "Contratos comerciales, acuerdos de accionistas, garantías, incumplimientos contractuales y resguardo patrimonial.",
    deliverables: [
      "Revisión y redacción integral de contratos y adendas estratégicas.",
      "Opinión técnica sobre contingencias, penalidades y mecanismos de garantía.",
      "Representación en negociaciones y recuperación de obligaciones.",
    ],
    leadLawyerId: "jorge-caillaux",
  },
  {
    id: "laboral",
    index: "02",
    code: "LB-02",
    title: "Derecho Laboral",
    shortTitle: "Laboral",
    overview:
      "Prevención de riesgos laborales y defensa ordenada frente a contingencias individuales, colectivas o procedimientos inspectivos que pueden comprometer la operación de la empresa.",
    typicalScope:
      "Auditorías preventivas, contratación de personal, desvinculaciones, reglamentos internos y atención de requerimientos ante SUNAFIL.",
    deliverables: [
      "Diagnóstico documental de planillas, contratos y políticas internas.",
      "Estrategia legal para ceses, acuerdos de desvinculación y descargos.",
      "Acompañamiento en fiscalizaciones y controversias laborales.",
    ],
    leadLawyerId: "juan-elias",
  },
  {
    id: "arbitraje",
    index: "03",
    code: "AR-03",
    title: "Arbitraje y Resolución de Conflictos",
    shortTitle: "Arbitraje",
    overview:
      "Conducción reservada y técnica de disputas comerciales complejas en sede arbitral, negociación asistida y conciliación, protegiendo tanto la posición jurídica como el valor económico del encargo.",
    typicalScope:
      "Controversias derivadas de contratos de obra, suministro, servicios corporativos y ejecución de garantías comerciales.",
    deliverables: [
      "Evaluación preliminar de viabilidad, cuantía y fortaleza probatoria.",
      "Redacción y revisión de cláusulas arbitrales para nuevos acuerdos.",
      "Patrocinio integral durante las etapas postulatoria, probatoria y de laudo.",
    ],
    leadLawyerId: "gilmar-garcia",
  },
  {
    id: "concursal",
    index: "04",
    code: "CN-04",
    title: "Derecho Concursal",
    shortTitle: "Concursal",
    overview:
      "Asesoría preventiva y defensa en procedimientos concursales orientados a ordenar acreencias, resguardar activos y evaluar alternativas sostenibles frente a tensiones de liquidez.",
    typicalScope:
      "Reconocimiento y verificación de créditos, participación en juntas de acreedores, acuerdos de refinanciamiento y prevención de insolvencia.",
    deliverables: [
      "Análisis de prelación, riesgos patrimoniales y exposición de créditos.",
      "Estrategia de negociación con acreedores o deudores bajo reserva.",
      "Acompañamiento técnico en trámites y controversias ante la autoridad concursal.",
    ],
    leadLawyerId: "gilmar-garcia",
  },
];

const ARTICLES: readonly ArticleItem[] = [
  {
    id: "contratos-corporativos",
    code: "AP-01",
    category: "CONTRATOS CORPORATIVOS",
    readTime: "4 min de lectura",
    title: "Cláusulas críticas antes de suscribir un contrato comercial en el Perú",
    subtitle:
      "Cómo alinear penalidades, resolución contractual y distribución de riesgos para evitar litigios evitables.",
    referenceNote: "Marco referencial: Código Civil peruano",
    relatedAreaId: "civil-comercial",
    context: [
      "En operaciones comerciales recurrentes, muchas controversias no nacen por mala fe, sino por cláusulas copiadas de modelos genéricos que no reflejan la operación real ni prevén escenarios de retraso, fuerza mayor o cambio de alcance.",
      "Una revisión preventiva antes de la firma permite definir con precisión qué constituye incumplimiento esencial, cómo se activa un remedio contractual y qué soporte probatorio será necesario si la relación se deteriora.",
    ],
    keyPoints: [
      {
        heading: "Delimitación del objeto y entregables",
        detail:
          "Cuando los hitos y criterios de conformidad quedan vagos, la discusión se desplaza rápidamente al pago. Vincular cada obligación a un documento verificable reduce fricciones.",
      },
      {
        heading: "Penalidades proporcionales y ejecutables",
        detail:
          "Las penalidades desmedidas suelen generar discusiones de reducción o inaplicación. Es preferible establecer tramos claros y coherentes con el impacto operativo.",
      },
      {
        heading: "Mecanismos escalonados de solución",
        detail:
          "Incluir una instancia previa de negociación ejecutiva con plazo fijo antes del arbitraje o proceso judicial protege la relación comercial sin debilitar los plazos de defensa.",
      },
    ],
    checklist: [
      "Verificar facultades vigentes de los representantes firmantes en registros públicos.",
      "Confirmar plazo de subsanación antes de activar resolución de pleno derecho.",
      "Alinear jurisdicción o convenio arbitral en todos los contratos y adendas vinculadas.",
    ],
  },
  {
    id: "cumplimiento-laboral",
    code: "AP-02",
    category: "CUMPLIMIENTO LABORAL",
    readTime: "5 min de lectura",
    title: "Orden documental para prevenir contingencias frente a fiscalizaciones de SUNAFIL",
    subtitle:
      "Tres controles internos que permiten responder con solvencia y dentro de plazo ante un requerimiento inspectivo.",
    referenceNote: "Marco referencial: Normativa laboral vigente",
    relatedAreaId: "laboral",
    context: [
      "Las observaciones más costosas durante una inspección laboral suelen originarse en brechas documentales acumuladas: contratos modales sin causa objetiva suficientemente sustentada, registros de asistencia incompletos o comunicaciones internas desordenadas.",
      "Anticiparse mediante una auditoría breve y reservada no busca burocratizar la operación, sino asegurar consistencia entre lo que ocurre en la práctica diaria y el respaldo formal que exige la autoridad.",
    ],
    keyPoints: [
      {
        heading: "Sustento real de contratos sujetos a modalidad",
        detail:
          "No basta renovar formatos estándar. La causa temporal u objetiva debe guardar correspondencia verificable con el proyecto, campaña o necesidad del negocio.",
      },
      {
        heading: "Trazabilidad de jornada y descansos",
        detail:
          "Contar con políticas claras sobre control de asistencia, horas extraordinarias y teletrabajo reduce significativamente el margen de presunciones desfavorables.",
      },
      {
        heading: "Protocolo único de respuesta inspectiva",
        detail:
          "Centralizar la revisión de requerimientos antes de remitir información evita contradicciones entre áreas y garantiza cumplimiento estricto de los plazos otorgados.",
      },
    ],
    checklist: [
      "Auditar vigencia y causal de los contratos modales activos.",
      "Validar que el reglamento interno y políticas de prevención estén debidamente comunicadas.",
      "Designar responsables claros para recopilar evidencia ante notificaciones.",
    ],
  },
  {
    id: "arbitraje-comercial",
    code: "AP-03",
    category: "ARBITRAJE COMERCIAL",
    readTime: "4 min de lectura",
    title: "Cómo redactar una cláusula arbitral eficaz para disputas corporativas",
    subtitle:
      "Elementos esenciales para prevenir impugnaciones preliminares y asegurar confidencialidad en la controversia.",
    referenceNote: "Marco referencial: Decreto Legislativo N.º 1071",
    relatedAreaId: "arbitraje",
    context: [
      "El arbitraje ofrece especialidad técnica, celeridad relativa y mayor reserva que la jurisdicción ordinaria, pero esas ventajas se diluyen cuando la cláusula compromisoria es ambigua o mezcla instituciones incompatibles.",
      "Definir con exactitud las reglas del convenio arbitral al momento de negociar el contrato evita meses perdidos discutiendo competencia antes de entrar al fondo del asunto.",
    ],
    keyPoints: [
      {
        heading: "Elección expresa de centro o reglas",
        detail:
          "Especificar la institución administradora con denominación correcta y señalar si el arbitraje será de derecho previene conflictos sobre designación de árbitros.",
      },
      {
        heading: "Conformación proporcional al monto",
        detail:
          "Establecer un criterio claro entre árbitro único y tribunal arbitral según la cuantía permite equilibrar rigor técnico y previsibilidad de costos.",
      },
      {
        heading: "Alcance coherente con contratos conexos",
        detail:
          "En acuerdos que incluyen garantías, cartas fianza o anexos técnicos, la incompatibilidad de foros puede fragmentar una misma disputa en procesos paralelos.",
      },
    ],
    checklist: [
      "Confirmar redacción precisa de sede, idioma y tipo de arbitraje.",
      "Revisar si existen acuerdos accesorios con cláusulas de jurisdicción distinta.",
      "Incorporar reglas de notificación válidas mediante correos corporativos vigentes.",
    ],
  },
];

const URGENCY_OPTIONS: readonly {
  readonly value: UrgencyLevel;
  readonly hint: string;
}[] = [
  {
    value: "Consulta preventiva",
    hint: "Revisión planificada y orden documental",
  },
  {
    value: "Plazo próximo",
    hint: "Vencimiento o reunión en curso",
  },
  {
    value: "Contingencia activa",
    hint: "Notificación, disputa o proceso en marcha",
  },
];

const AREA_BY_ID: Record<PracticeAreaId, PracticeAreaItem> = {
  "civil-comercial": PRACTICE_AREAS[0],
  laboral: PRACTICE_AREAS[1],
  arbitraje: PRACTICE_AREAS[2],
  concursal: PRACTICE_AREAS[3],
};

const LAWYER_BY_ID: Record<string, LawyerProfile> = {
  "jorge-caillaux": LAWYERS[0],
  "juan-elias": LAWYERS[1],
  "sandra-rodriguez": LAWYERS[2],
  "gilmar-garcia": LAWYERS[3],
};

function generateDossierCode(): string {
  if (typeof window !== "undefined" && window.crypto?.getRandomValues) {
    const buffer = new Uint32Array(1);
    window.crypto.getRandomValues(buffer);
    const num = 1000 + (buffer[0] % 9000);
    return `CAX-${num}`;
  }
  return "CAX-4820";
}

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

async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    return copyTextFallback(text);
  } catch {
    return copyTextFallback(text);
  }
}

export function EstudioCaillauxProposal() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  const [selectedAreaId, setSelectedAreaId] =
    useState<PracticeAreaId>("civil-comercial");
  const [activeLawyerModal, setActiveLawyerModal] =
    useState<LawyerProfile | null>(null);
  const [activeArticleModal, setActiveArticleModal] =
    useState<ArticleItem | null>(null);

  // Confidential consultation builder state
  const [clientType, setClientType] = useState<ClientType>("Empresa");
  const [briefAreaId, setBriefAreaId] =
    useState<PracticeAreaId>("civil-comercial");
  const [urgency, setUrgency] = useState<UrgencyLevel>("Consulta preventiva");
  const [contactName, setContactName] = useState("");
  const [briefDescription, setBriefDescription] = useState("");
  const [requestedContext, setRequestedContext] = useState<string | null>(null);
  const [dossierCode, setDossierCode] = useState("CAX-0000");
  const [dossierGenerated, setDossierGenerated] = useState(false);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">(
    "idle"
  );
  const [emailCopied, setEmailCopied] = useState(false);

  const nameInputId = useId();
  const descriptionInputId = useId();
  const heroRef = useRef<HTMLElement | null>(null);

  // Global reading progress bar (#1DB844 thin rule under sticky header)
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 30,
    restDelta: 0.001,
  });

  // Hero subtle parallax (video depth + floating architectural emblem plate)
  const { scrollYProgress: heroScrollProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const emblemParallaxY = useTransform(heroScrollProgress, [0, 1], [0, 56]);
  const videoParallaxY = useTransform(heroScrollProgress, [0, 1], [0, 72]);

  useEffect(() => {
    setDossierCode(generateDossierCode());
  }, []);

  useEffect(() => {
    function handleScroll() {
      setIsScrolled(window.scrollY > 24);
    }
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const hasOverlay =
      mobileMenuOpen || activeLawyerModal !== null || activeArticleModal !== null;
    if (!hasOverlay) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
        setActiveLawyerModal(null);
        setActiveArticleModal(null);
      }
    }

    const previousOverflow = document.body.style.overflow;
    if (activeLawyerModal !== null || activeArticleModal !== null) {
      document.body.style.overflow = "hidden";
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [mobileMenuOpen, activeLawyerModal, activeArticleModal]);

  const briefArea = AREA_BY_ID[briefAreaId];
  const suggestedLawyer = LAWYER_BY_ID[briefArea.leadLawyerId];
  const trimmedName = contactName.trim();
  const trimmedDescription = briefDescription.trim();

  const dossierSummary = useMemo(() => {
    const lines = [
      "ESTUDIO CAILLAUX — FICHA CONFIDENCIAL DE CONSULTA",
      `Código de referencia: ${dossierCode}`,
      `Sede: ${STUDIO_ADDRESS}, ${STUDIO_CITY}`,
      "",
      `Tipo de cliente: ${clientType}`,
      `Área de práctica: ${briefArea.title} (${briefArea.code})`,
      `Prioridad: ${urgency}`,
      `Referencia solicitada: ${requestedContext || suggestedLawyer.name}`,
      `Solicitante: ${trimmedName || "Por indicar en conversación privada"}`,
      `Resumen preliminar: ${
        trimmedDescription ||
        "Pendiente de exponer bajo reserva en la primera reunión."
      }`,
      "",
      `Canal confidencial: ${STUDIO_EMAIL} · ${STUDIO_PHONE_DISPLAY}`,
    ];
    return lines.join("\n");
  }, [
    dossierCode,
    clientType,
    briefArea,
    urgency,
    requestedContext,
    suggestedLawyer.name,
    trimmedName,
    trimmedDescription,
  ]);

  const mailtoHref = useMemo(() => {
    const subject = `Consulta confidencial ${dossierCode} — ${briefArea.shortTitle}`;
    return `mailto:${STUDIO_EMAIL}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(dossierSummary)}`;
  }, [dossierCode, briefArea.shortTitle, dossierSummary]);

  const whatsappHref = useMemo(() => {
    return `https://wa.me/${STUDIO_WHATSAPP_NUMBER}?text=${encodeURIComponent(
      dossierSummary
    )}`;
  }, [dossierSummary]);

  const isCustomized =
    clientType !== "Empresa" ||
    briefAreaId !== "civil-comercial" ||
    urgency !== "Consulta preventiva" ||
    trimmedName.length > 0 ||
    trimmedDescription.length > 0 ||
    requestedContext !== null ||
    dossierGenerated;

  function scrollToConsulta(areaId: PracticeAreaId, contextLabel: string) {
    setBriefAreaId(areaId);
    setRequestedContext(contextLabel);
    setDossierGenerated(false);
    setCopyState("idle");
    const target = document.getElementById("consulta");
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function handleGenerateDossier(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setDossierCode(generateDossierCode());
    setDossierGenerated(true);
    setCopyState("idle");
  }

  async function handleCopyDossier() {
    const ok = await copyToClipboard(dossierSummary);
    setCopyState(ok ? "copied" : "error");
    window.setTimeout(() => setCopyState("idle"), 2500);
  }

  async function handleCopyEmail() {
    const ok = await copyToClipboard(STUDIO_EMAIL);
    if (!ok) return;
    setEmailCopied(true);
    window.setTimeout(() => setEmailCopied(false), 2200);
  }

  function handleResetDossier() {
    setClientType("Empresa");
    setBriefAreaId("civil-comercial");
    setUrgency("Consulta preventiva");
    setContactName("");
    setBriefDescription("");
    setRequestedContext(null);
    setDossierCode(generateDossierCode());
    setDossierGenerated(false);
    setCopyState("idle");
  }

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="min-h-screen overflow-x-clip bg-[#FFFFFF] text-[#0A0E14] selection:bg-[#0B2E4E] selection:text-white"
        style={BODY_FONT}
      >
        {/* 1. OBSIDIAN & NAVY STICKY HEADER */}
        <header
          className={`sticky top-0 z-50 transition-colors duration-300 ${
            isScrolled
              ? "border-b border-white/15 bg-[#0A0E14]/95 backdrop-blur-md"
              : "border-b border-white/10 bg-[#0A0E14]/95 backdrop-blur-sm"
          }`}
        >
          <div className="mx-auto flex h-[74px] max-w-[1400px] items-center justify-between gap-4 px-5 sm:h-[80px] sm:px-8 lg:px-12">
            <a
              href="#inicio"
              aria-label="Estudio Caillaux — Inicio"
              className="flex shrink-0 items-center py-1 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#1DB844]"
            >
              <img
                src={LOGO_SRC}
                alt="Estudio Caillaux"
                width={1024}
                height={234}
                className="h-[28px] w-auto object-contain sm:h-[32px] lg:h-[34px]"
              />
            </a>

            <nav
              aria-label="Navegación principal"
              className="hidden items-center gap-6 lg:flex xl:gap-9"
            >
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="whitespace-nowrap text-[11px] font-medium tracking-[0.18em] text-white/78 transition-colors duration-200 hover:text-white focus:outline-none focus-visible:ring-1 focus-visible:ring-[#1DB844]"
                >
                  {item.label}
                </a>
              ))}
            </nav>

            <div className="flex items-center gap-3">
              <a
                href="#consulta"
                className="hidden min-h-[40px] items-center justify-center whitespace-nowrap border border-white/80 px-5 text-[10.5px] font-medium tracking-[0.2em] text-white transition-colors duration-200 hover:bg-white hover:text-[#0A0E14] focus:outline-none focus-visible:ring-1 focus-visible:ring-[#1DB844] sm:inline-flex"
              >
                CONSULTA PRIVADA
              </a>

              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-expanded={mobileMenuOpen}
                aria-controls="caillaux-mobile-drawer"
                aria-label={mobileMenuOpen ? "Cerrar menú" : "Abrir menú"}
                className="inline-flex h-11 w-11 items-center justify-center border border-white/25 text-white transition-colors hover:border-white/70 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#1DB844] lg:hidden"
              >
                {mobileMenuOpen ? (
                  <X className="h-4 w-4 stroke-[1.6]" />
                ) : (
                  <Menu className="h-4 w-4 stroke-[1.6]" />
                )}
              </button>
            </div>
          </div>

          {/* 2px emerald scroll-progress hairline at very bottom of sticky header */}
          <div className="relative h-[2px] w-full bg-white/10">
            <motion.div
              style={{ scaleX: smoothProgress }}
              className="h-full w-full origin-left bg-[#1DB844]"
            />
          </div>

          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.nav
                id="caillaux-mobile-drawer"
                aria-label="Navegación móvil"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.24, ease: EASE_EDITORIAL }}
                className="border-t border-white/10 bg-[#0A0E14] lg:hidden"
              >
                <div className="mx-auto max-w-[1400px] divide-y divide-white/10 px-5 py-2 sm:px-8">
                  {NAV_ITEMS.map((item) => (
                    <a
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex min-h-[52px] items-center justify-between text-[11.5px] font-medium tracking-[0.18em] text-white/90 transition-colors hover:text-white"
                    >
                      <span>{item.label}</span>
                      <ArrowRight className="h-3.5 w-3.5 text-[#1DB844]" />
                    </a>
                  ))}
                  <div className="py-5">
                    <a
                      href="#consulta"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex min-h-[46px] w-full items-center justify-center border border-white/85 text-[11px] font-medium tracking-[0.2em] text-white transition-colors hover:bg-white hover:text-[#0A0E14]"
                    >
                      CONSULTA PRIVADA
                    </a>
                    <div className="mt-4 flex flex-col gap-1 text-[12px] text-white/60">
                      <span>{STUDIO_ADDRESS}</span>
                      <span style={MONO_FONT}>{STUDIO_PHONE_DISPLAY}</span>
                    </div>
                  </div>
                </div>
              </motion.nav>
            )}
          </AnimatePresence>
        </header>

        <main id="inicio">
          {/* 2. MICHAEL KORS-STYLE FULL-BLEED ARCHITECTURAL VIDEO HERO */}
          <section
            ref={heroRef}
            className="relative flex min-h-[90vh] flex-col justify-between overflow-x-clip bg-[#0A0E14] text-white"
          >
            {/* Background looping video + architectural navy scrim */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
              <motion.div
                style={{ y: videoParallaxY }}
                className="absolute -inset-y-12 inset-x-0"
              >
                <video
                  src={HERO_VIDEO_SRC}
                  poster={HERO_POSTER_SRC}
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  aria-hidden="true"
                  className="h-full w-full object-cover object-center opacity-75"
                />
              </motion.div>
              <div className="absolute inset-0 bg-[#0B2E4E]/68" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0A0E14]/92 via-[#0B2E4E]/35 to-[#0A0E14]/65" />
            </div>

            {/* Subtle top metadata strip */}
            <div className="relative z-10 mx-auto flex w-full max-w-[1400px] flex-wrap items-center justify-between gap-3 border-b border-white/15 px-5 py-4 sm:px-8 lg:px-12">
              <div
                className="flex items-center gap-2.5 text-[10.5px] tracking-[0.18em] text-white/80 uppercase"
                style={MONO_FONT}
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#1DB844]" />
                <span>Atención confidencial · Previa cita</span>
              </div>
              <span
                className="hidden text-[10.5px] tracking-[0.16em] text-white/65 uppercase sm:inline"
                style={MONO_FONT}
              >
                Urb. Neptuno · Santiago de Surco
              </span>
            </div>

            {/* Centerpiece editorial grid */}
            <div className="relative z-10 mx-auto grid w-full max-w-[1400px] grid-cols-1 items-center gap-10 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-12 lg:gap-12 lg:px-12 lg:py-24">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: EASE_EDITORIAL }}
                className="lg:col-span-8 xl:col-span-9"
              >
                <p
                  className="text-[11px] tracking-[0.2em] text-[#8FC1EE] uppercase"
                  style={MONO_FONT}
                >
                  Estudio Jurídico · Lima, Perú
                </p>

                <h1
                  className="mt-5 max-w-[18ch] text-[clamp(2.65rem,5.9vw,5.65rem)] font-normal leading-[1.01] tracking-[-0.02em] text-white"
                  style={DISPLAY_FONT}
                >
                  Asesoría legal integral y estrategias efectivas con{" "}
                  <span className="italic text-white/95">
                    estricta confidencialidad.
                  </span>
                </h1>

                <p className="mt-7 max-w-[50ch] text-[15.5px] leading-[1.68] text-white/80 sm:text-[17px]">
                  Representación jurídica multidisciplinaria para directorios,
                  empresas y patrimonios privados en Derecho Civil y Comercial,
                  Laboral, Arbitraje y Concursal.
                </p>

                <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
                  <a
                    href="#consulta"
                    className="inline-flex min-h-[50px] items-center gap-3 bg-white px-7 py-3 text-[11.5px] font-semibold tracking-[0.18em] text-[#0A0E14] uppercase transition-colors duration-200 hover:bg-[#F4F5F7] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1DB844] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0E14]"
                  >
                    <span>Iniciar consulta</span>
                    <ArrowRight className="h-4 w-4 stroke-[1.6]" />
                  </a>

                  <a
                    href="#servicios"
                    className="border-b border-white/45 pb-1 text-[11.5px] font-medium tracking-[0.18em] text-white/90 uppercase transition-colors hover:border-[#1DB844] hover:text-white"
                  >
                    Áreas de práctica
                  </a>
                </div>
              </motion.div>

              {/* Floating architectural emblem plate with subtle scroll parallax */}
              <motion.div
                style={{ y: emblemParallaxY }}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9, delay: 0.14, ease: EASE_EDITORIAL }}
                className="justify-self-start lg:col-span-4 lg:justify-self-end xl:col-span-3"
              >
                <figure className="w-[176px] border border-white/20 bg-[#050809] p-3.5 shadow-2xl shadow-black/40 sm:w-[204px] lg:w-[228px]">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="h-[2px] w-7 bg-[#1DB844]" />
                    <span
                      className="text-[9.5px] tracking-[0.18em] text-white/55 uppercase"
                      style={MONO_FONT}
                    >
                      Monograma
                    </span>
                  </div>
                  <div className="overflow-hidden border border-white/10 bg-[#050809]">
                    <img
                      src={EMBLEM_SRC}
                      alt="Monograma oficial de Estudio Caillaux"
                      width={512}
                      height={677}
                      className="h-auto w-full object-contain"
                    />
                  </div>
                  <figcaption
                    className="mt-3 flex items-center justify-between border-t border-white/10 pt-2.5 text-[9.5px] tracking-[0.16em] text-white/60 uppercase"
                    style={MONO_FONT}
                  >
                    <span>Surco</span>
                    <span>Lima · PE</span>
                  </figcaption>
                </figure>
              </motion.div>
            </div>

            {/* Bottom quiet link rail */}
            <div className="relative z-10 border-t border-white/15">
              <div className="mx-auto flex max-w-[1400px] flex-col gap-4 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-12">
                <nav
                  aria-label="Accesos rápidos"
                  className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[10.5px] tracking-[0.2em] text-white/75 uppercase"
                  style={MONO_FONT}
                >
                  {HERO_RAIL_LINKS.map((link, idx) => (
                    <span key={link.href} className="inline-flex items-center gap-4">
                      {idx > 0 && (
                        <span className="text-white/30" aria-hidden="true">
                          ·
                        </span>
                      )}
                      <a
                        href={link.href}
                        className="transition-colors hover:text-white"
                      >
                        {link.label}
                      </a>
                    </span>
                  ))}
                </nav>

                <div
                  className="flex flex-wrap items-center gap-x-6 gap-y-1 text-[11px] tracking-[0.06em] text-white/65"
                  style={MONO_FONT}
                >
                  <a
                    href={STUDIO_PHONE_HREF}
                    className="transition-colors hover:text-white"
                  >
                    {STUDIO_PHONE_DISPLAY}
                  </a>
                  <a
                    href={`mailto:${STUDIO_EMAIL}`}
                    className="hidden transition-colors hover:text-white md:inline"
                  >
                    {STUDIO_EMAIL}
                  </a>
                </div>
              </div>
            </div>
          </section>

          {/* 3. THE FIRM MANIFESTO & CONFIDENTIALITY STANDARDS (#FFFFFF) */}
          <section
            id="la-firma"
            aria-labelledby="la-firma-heading"
            className="bg-[#FFFFFF] text-[#0A0E14]"
          >
            <div className="mx-auto max-w-[1400px] px-5 py-24 sm:px-8 sm:py-28 lg:px-12 lg:py-36">
              <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.65, ease: EASE_EDITORIAL }}
                  className="flex flex-col justify-between lg:col-span-4"
                >
                  <div>
                    <p
                      className="text-[11px] tracking-[0.2em] text-[#2C76BB] uppercase"
                      style={MONO_FONT}
                    >
                      01 / La Firma
                    </p>

                    <div className="mt-8 flex items-stretch gap-5">
                      <div className="relative w-px shrink-0 bg-[#D6DBE1]">
                        <motion.div
                          initial={{ scaleY: 0 }}
                          whileInView={{ scaleY: 1 }}
                          viewport={{ once: true, amount: 0.15 }}
                          transition={{
                            duration: 0.9,
                            delay: 0.15,
                            ease: EASE_EDITORIAL,
                          }}
                          className="h-full w-full origin-top bg-[#0B2E4E]"
                        />
                        <span className="absolute -bottom-1 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-[#1DB844]" />
                      </div>
                      <dl className="space-y-4 text-[13px] leading-[1.55] text-[#4A5563]">
                        <div>
                          <dt
                            className="text-[10px] tracking-[0.18em] text-[#0B2E4E] uppercase"
                            style={MONO_FONT}
                          >
                            Sede principal
                          </dt>
                          <dd className="mt-1">{STUDIO_ADDRESS}</dd>
                        </div>
                        <div>
                          <dt
                            className="text-[10px] tracking-[0.18em] text-[#0B2E4E] uppercase"
                            style={MONO_FONT}
                          >
                            Modalidad
                          </dt>
                          <dd className="mt-1">
                            Reuniones presenciales y virtuales previa cita
                          </dd>
                        </div>
                        <div>
                          <dt
                            className="text-[10px] tracking-[0.18em] text-[#0B2E4E] uppercase"
                            style={MONO_FONT}
                          >
                            Clientes
                          </dt>
                          <dd className="mt-1">
                            Empresas, directorios y patrimonio privado
                          </dd>
                        </div>
                      </dl>
                    </div>
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    duration: 0.7,
                    delay: 0.08,
                    ease: EASE_EDITORIAL,
                  }}
                  className="lg:col-span-8"
                >
                  <h2
                    id="la-firma-heading"
                    className="max-w-[20ch] text-[clamp(2.25rem,4.3vw,4.1rem)] font-normal leading-[1.06] tracking-[-0.02em] text-[#0B2E4E]"
                    style={DISPLAY_FONT}
                  >
                    Rigor analítico y discreción para decisiones que definen
                    patrimonios y operaciones.
                  </h2>

                  <div className="mt-10 grid grid-cols-1 gap-8 border-t border-[#D6DBE1] pt-8 text-[15.5px] leading-[1.72] text-[#3D4754] md:grid-cols-2">
                    <p>
                      En Estudio Caillaux entendemos el ejercicio legal como una
                      disciplina de precisión y resguardo. Antes de redactar una
                      demanda o renegociar un acuerdo, ordenamos los hechos,
                      auditamos la evidencia y evaluamos con sobriedad cada
                      alternativa.
                    </p>
                    <p>
                      Nuestra estructura multidisciplinaria en Santiago de Surco
                      permite responder en una sola mesa de trabajo a asuntos
                      que cruzan el derecho civil, comercial, laboral, arbitral
                      y concursal, evitando criterios fragmentados y exposición
                      innecesaria.
                    </p>
                  </div>
                </motion.div>
              </div>

              {/* 3 Architectural Pillars with hairline dividers */}
              <div className="mt-20 grid grid-cols-1 border-t border-b border-[#D6DBE1] md:grid-cols-3 md:divide-x md:divide-[#D6DBE1]">
                {MANIFESTO_PILLARS.map((pillar, index) => (
                  <motion.article
                    key={pillar.index}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{
                      duration: 0.6,
                      delay: index * 0.08,
                      ease: EASE_EDITORIAL,
                    }}
                    className={`group flex flex-col justify-between py-10 md:px-8 lg:px-10 lg:py-12 ${
                      index > 0 ? "border-t border-[#D6DBE1] md:border-t-0" : ""
                    } ${index === 0 ? "md:pl-0" : ""} ${
                      index === 2 ? "md:pr-0" : ""
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span
                          className="text-[11px] tracking-[0.2em] text-[#2C76BB]"
                          style={MONO_FONT}
                        >
                          {pillar.index}
                        </span>
                        <span className="h-px w-8 bg-[#D6DBE1] transition-all duration-300 group-hover:w-12 group-hover:bg-[#1DB844]" />
                      </div>

                      <h3
                        className="mt-7 text-[30px] font-normal leading-[1.12] tracking-[-0.015em] text-[#0B2E4E] lg:text-[32px]"
                        style={DISPLAY_FONT}
                      >
                        {pillar.title}
                      </h3>

                      <p
                        className="mt-2 text-[10.5px] tracking-[0.14em] text-[#5B6675] uppercase"
                        style={MONO_FONT}
                      >
                        {pillar.caption}
                      </p>

                      <p className="mt-6 text-[15px] leading-[1.7] text-[#3D4754]">
                        {pillar.description}
                      </p>
                    </div>
                  </motion.article>
                ))}
              </div>

              {/* Quiet factual bar */}
              <div className="mt-10 grid grid-cols-2 gap-6 text-[12px] text-[#4A5563] sm:grid-cols-4">
                <div className="border-l border-[#D6DBE1] pl-4">
                  <p
                    className="text-[28px] leading-none text-[#0B2E4E]"
                    style={DISPLAY_FONT}
                  >
                    04
                  </p>
                  <p className="mt-1.5 text-[11px] tracking-[0.06em] text-[#5B6675]">
                    Áreas de práctica integradas
                  </p>
                </div>
                <div className="border-l border-[#D6DBE1] pl-4">
                  <p
                    className="text-[28px] leading-none text-[#0B2E4E]"
                    style={DISPLAY_FONT}
                  >
                    04
                  </p>
                  <p className="mt-1.5 text-[11px] tracking-[0.06em] text-[#5B6675]">
                    Abogados en equipo principal
                  </p>
                </div>
                <div className="border-l border-[#D6DBE1] pl-4">
                  <p
                    className="text-[28px] leading-none text-[#0B2E4E]"
                    style={DISPLAY_FONT}
                  >
                    100%
                  </p>
                  <p className="mt-1.5 text-[11px] tracking-[0.06em] text-[#5B6675]">
                    Reserva y atención previa cita
                  </p>
                </div>
                <div className="border-l border-[#1DB844] pl-4">
                  <p
                    className="text-[28px] leading-none text-[#0B2E4E]"
                    style={DISPLAY_FONT}
                  >
                    Surco
                  </p>
                  <p className="mt-1.5 text-[11px] tracking-[0.06em] text-[#5B6675]">
                    Calle Mar Coral 164 · Neptuno
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* 4. REAL LEGAL TEAM MONOGRAPH (#F4F5F7) */}
          <section
            id="equipo"
            aria-labelledby="equipo-heading"
            className="border-t border-b border-[#D6DBE1] bg-[#F4F5F7] text-[#0A0E14]"
          >
            <div className="mx-auto max-w-[1400px] px-5 py-24 sm:px-8 sm:py-28 lg:px-12 lg:py-32">
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.65, ease: EASE_EDITORIAL }}
                className="flex flex-col gap-6 border-b border-[#D6DBE1] pb-10 lg:flex-row lg:items-end lg:justify-between"
              >
                <div className="max-w-[680px]">
                  <p
                    className="text-[11px] tracking-[0.2em] text-[#2C76BB] uppercase"
                    style={MONO_FONT}
                  >
                    02 / Nuestro Equipo
                  </p>
                  <h2
                    id="equipo-heading"
                    className="mt-3 text-[clamp(2.25rem,4.1vw,3.85rem)] font-normal leading-[1.05] tracking-[-0.02em] text-[#0B2E4E]"
                    style={DISPLAY_FONT}
                  >
                    Abogados con criterio complementario y trato directo
                  </h2>
                </div>
                <p className="max-w-[40ch] text-[15px] leading-[1.66] text-[#4A5563]">
                  Seleccione cada perfil para revisar su enfoque de práctica y
                  coordinar una reunión confidencial con el despacho.
                </p>
              </motion.div>

              <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {LAWYERS.map((lawyer, index) => (
                  <motion.article
                    key={lawyer.id}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{
                      duration: 0.6,
                      delay: index * 0.07,
                      ease: EASE_EDITORIAL,
                    }}
                    className="group flex flex-col border border-[#D6DBE1] bg-white transition-colors duration-300 hover:border-[#0B2E4E]/50"
                  >
                    <button
                      type="button"
                      onClick={() => setActiveLawyerModal(lawyer)}
                      className="flex h-full w-full flex-col text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2C76BB]"
                    >
                      {/* Portrait frame matched closely to natural ~1.17:1 ratio */}
                      <div className="relative aspect-[6/5] w-full overflow-hidden bg-[#7D8287]">
                        <img
                          src={lawyer.photo}
                          alt={`${lawyer.name} — ${lawyer.role} en Estudio Caillaux`}
                          className="h-full w-full origin-top scale-[1.02] object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.055]"
                        />
                        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-[#1DB844] opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                      </div>

                      <div className="flex flex-1 flex-col justify-between p-6">
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`text-[10px] font-medium tracking-[0.16em] uppercase ${
                                lawyer.isPartner
                                  ? "text-[#2C76BB]"
                                  : "text-[#5B6675]"
                              }`}
                              style={MONO_FONT}
                            >
                              {lawyer.role}
                            </span>
                            {lawyer.isPartner && (
                              <span
                                className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#1DB844]"
                                title="Socio Fundador"
                              />
                            )}
                          </div>

                          <h3
                            className="mt-3 text-[25px] font-normal leading-[1.12] tracking-[-0.01em] text-[#0B2E4E]"
                            style={DISPLAY_FONT}
                          >
                            {lawyer.name}
                          </h3>

                          <p className="mt-3 text-[13.5px] leading-[1.6] text-[#4A5563]">
                            {lawyer.shortFocus}
                          </p>
                        </div>

                        <div className="mt-6 flex items-center justify-between border-t border-[#D6DBE1] pt-4 text-[10.5px] font-medium tracking-[0.16em] text-[#0B2E4E] uppercase">
                          <span style={MONO_FONT}>Ver perfil</span>
                          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                        </div>
                      </div>
                    </button>
                  </motion.article>
                ))}
              </div>
            </div>
          </section>

          {/* 5. INTERACTIVE PRACTICE AREAS INDEX (#0B2E4E) */}
          <section
            id="servicios"
            aria-labelledby="servicios-heading"
            className="bg-[#0B2E4E] text-white"
          >
            <div className="mx-auto max-w-[1400px] px-5 py-24 sm:px-8 sm:py-28 lg:px-12 lg:py-32">
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.65, ease: EASE_EDITORIAL }}
                className="flex flex-col gap-6 border-b border-white/15 pb-10 lg:flex-row lg:items-end lg:justify-between"
              >
                <div className="max-w-[700px]">
                  <p
                    className="text-[11px] tracking-[0.2em] text-[#8FC1EE] uppercase"
                    style={MONO_FONT}
                  >
                    03 / Servicios y Áreas de Práctica
                  </p>
                  <h2
                    id="servicios-heading"
                    className="mt-3 text-[clamp(2.25rem,4.1vw,3.9rem)] font-normal leading-[1.05] tracking-[-0.02em] text-white"
                    style={DISPLAY_FONT}
                  >
                    Cuatro frentes especializados bajo una misma dirección
                  </h2>
                </div>
                <p className="max-w-[38ch] text-[14.5px] leading-[1.68] text-white/75">
                  Explore el alcance técnico y los entregables habituales de
                  cada área. Puede preseleccionar el tema en su ficha privada.
                </p>
              </motion.div>

              <div className="divide-y divide-white/15 border-b border-white/15">
                {PRACTICE_AREAS.map((area) => {
                  const isActive = selectedAreaId === area.id;
                  const leadLawyer = LAWYER_BY_ID[area.leadLawyerId];

                  return (
                    <div
                      key={area.id}
                      className="relative transition-colors duration-300"
                    >
                      {isActive && (
                        <>
                          <motion.div
                            layoutId="active-practice-backdrop"
                            transition={{
                              duration: 0.38,
                              ease: EASE_EDITORIAL,
                            }}
                            className="pointer-events-none absolute inset-0 bg-[#2C76BB]/22"
                          />
                          <motion.div
                            layoutId="active-practice-rule"
                            transition={{
                              duration: 0.38,
                              ease: EASE_EDITORIAL,
                            }}
                            className="pointer-events-none absolute inset-y-0 left-0 w-[3px] bg-[#1DB844]"
                          />
                        </>
                      )}

                      <button
                        type="button"
                        onClick={() => setSelectedAreaId(area.id)}
                        aria-expanded={isActive}
                        aria-controls={`practice-panel-${area.id}`}
                        className="relative z-10 flex w-full flex-col items-start justify-between gap-4 px-4 py-8 text-left transition-colors hover:bg-white/[0.03] focus:outline-none focus-visible:ring-1 focus-visible:ring-[#1DB844] sm:flex-row sm:items-center sm:px-7 sm:py-9"
                      >
                        <div className="flex flex-wrap items-baseline gap-x-6 gap-y-2 sm:gap-x-10">
                          <span
                            className={`text-[12px] tracking-[0.2em] ${
                              isActive ? "text-[#1DB844]" : "text-white/50"
                            }`}
                            style={MONO_FONT}
                          >
                            {area.index}
                          </span>
                          <h3
                            className="text-[clamp(1.75rem,3vw,2.7rem)] font-normal leading-[1.08] tracking-[-0.015em] text-white"
                            style={DISPLAY_FONT}
                          >
                            {area.title}
                          </h3>
                        </div>

                        <div className="flex items-center gap-4 pl-0 sm:pl-4">
                          <span
                            className="hidden text-[10.5px] tracking-[0.18em] text-white/60 uppercase md:inline"
                            style={MONO_FONT}
                          >
                            {area.code}
                          </span>
                          <span
                            className={`inline-flex h-9 w-9 items-center justify-center border text-[16px] leading-none transition-colors ${
                              isActive
                                ? "border-[#1DB844] bg-[#1DB844]/15 text-white"
                                : "border-white/25 text-white/75"
                            }`}
                            aria-hidden="true"
                          >
                            {isActive ? "−" : "+"}
                          </span>
                        </div>
                      </button>

                      <AnimatePresence initial={false}>
                        {isActive && (
                          <motion.div
                            id={`practice-panel-${area.id}`}
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{
                              duration: 0.36,
                              ease: EASE_EDITORIAL,
                            }}
                            className="relative z-10 overflow-hidden"
                          >
                            <div className="grid grid-cols-1 gap-8 border-t border-white/15 px-4 pt-8 pb-10 sm:px-7 lg:grid-cols-12 lg:gap-10">
                              <div className="lg:col-span-5">
                                <p
                                  className="text-[10px] tracking-[0.2em] text-[#8FC1EE] uppercase"
                                  style={MONO_FONT}
                                >
                                  Alcance y enfoque
                                </p>
                                <p className="mt-3 text-[15.5px] leading-[1.72] text-white/85">
                                  {area.overview}
                                </p>
                                <p className="mt-5 border-l border-[#1DB844] pl-4 text-[13.5px] leading-[1.6] text-white/70">
                                  <strong className="font-medium text-white">
                                    Escenarios habituales:
                                  </strong>{" "}
                                  {area.typicalScope}
                                </p>
                              </div>

                              <div className="lg:col-span-4">
                                <p
                                  className="text-[10px] tracking-[0.2em] text-[#8FC1EE] uppercase"
                                  style={MONO_FONT}
                                >
                                  Entregables frecuentes
                                </p>
                                <ul className="mt-3 space-y-3">
                                  {area.deliverables.map((item) => (
                                    <li
                                      key={item}
                                      className="flex items-start gap-3 text-[14px] leading-[1.6] text-white/82"
                                    >
                                      <Check className="mt-1 h-3.5 w-3.5 shrink-0 text-[#1DB844]" />
                                      <span>{item}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>

                              <div className="flex flex-col justify-between gap-6 border-t border-white/12 pt-6 lg:col-span-3 lg:border-t-0 lg:border-l lg:border-white/15 lg:pl-8 lg:pt-0">
                                <div>
                                  <p
                                    className="text-[10px] tracking-[0.2em] text-white/55 uppercase"
                                    style={MONO_FONT}
                                  >
                                    Contacto de referencia
                                  </p>
                                  <p
                                    className="mt-2 text-[20px] leading-tight text-white"
                                    style={DISPLAY_FONT}
                                  >
                                    {leadLawyer.name}
                                  </p>
                                  <p className="mt-1 text-[12.5px] text-white/65">
                                    {leadLawyer.role}
                                  </p>
                                </div>

                                <button
                                  type="button"
                                  onClick={() =>
                                    scrollToConsulta(
                                      area.id,
                                      `Área: ${area.title} (${leadLawyer.name})`
                                    )
                                  }
                                  className="inline-flex min-h-[46px] w-full items-center justify-center gap-2.5 bg-white px-5 text-[10.5px] font-semibold tracking-[0.18em] text-[#0A0E14] uppercase transition-colors hover:bg-[#F4F5F7] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1DB844]"
                                >
                                  <span>Consultar esta área</span>
                                  <ArrowRight className="h-3.5 w-3.5" />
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

              {/* Cross-cutting confidentiality banner */}
              <div className="mt-10 flex flex-col gap-4 border border-white/15 bg-[#0A0E14]/35 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3.5 sm:items-center">
                  <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#1DB844] sm:mt-0" />
                  <p className="text-[13.5px] leading-[1.6] text-white/80">
                    <span className="font-medium text-white">
                      Asesoría corporativa transversal:
                    </span>{" "}
                    acompañamiento mensual para gerencias y directorios con
                    estricto acuerdo de confidencialidad.
                  </p>
                </div>
                <a
                  href="#consulta"
                  className="shrink-0 text-[11px] font-medium tracking-[0.18em] text-[#8FC1EE] uppercase underline decoration-[#8FC1EE]/40 underline-offset-4 transition-colors hover:text-white"
                  style={MONO_FONT}
                >
                  Preparar encargo
                </a>
              </div>
            </div>
          </section>

          {/* 6. LEGAL ARTICLES & BRIEFINGS LIBRARY (#FFFFFF) */}
          <section
            id="articulos"
            aria-labelledby="articulos-heading"
            className="bg-[#FFFFFF] text-[#0A0E14]"
          >
            <div className="mx-auto max-w-[1400px] px-5 py-24 sm:px-8 sm:py-28 lg:px-12 lg:py-32">
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.65, ease: EASE_EDITORIAL }}
                className="flex flex-col gap-6 border-b border-[#D6DBE1] pb-10 lg:flex-row lg:items-end lg:justify-between"
              >
                <div className="max-w-[680px]">
                  <p
                    className="text-[11px] tracking-[0.2em] text-[#2C76BB] uppercase"
                    style={MONO_FONT}
                  >
                    04 / Artículos y Apuntes
                  </p>
                  <h2
                    id="articulos-heading"
                    className="mt-3 text-[clamp(2.25rem,4.1vw,3.85rem)] font-normal leading-[1.05] tracking-[-0.02em] text-[#0B2E4E]"
                    style={DISPLAY_FONT}
                  >
                    Criterios ejecutivos para la agenda legal y corporativa
                  </h2>
                </div>
                <p className="max-w-[38ch] text-[15px] leading-[1.66] text-[#4A5563]">
                  Lecturas breves elaboradas en tono referencial sobre contratos
                  civiles, prevención laboral y arbitraje comercial en el Perú.
                </p>
              </motion.div>

              <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
                {ARTICLES.map((article, index) => (
                  <motion.article
                    key={article.id}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{
                      duration: 0.6,
                      delay: index * 0.08,
                      ease: EASE_EDITORIAL,
                    }}
                    className="group flex flex-col border border-[#D6DBE1] bg-white transition-colors duration-300 hover:border-[#0B2E4E]"
                  >
                    <button
                      type="button"
                      onClick={() => setActiveArticleModal(article)}
                      className="flex h-full w-full flex-col justify-between p-7 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2C76BB] lg:p-8"
                    >
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D6DBE1] pb-4">
                          <span
                            className="text-[10px] font-medium tracking-[0.16em] text-[#2C76BB] uppercase"
                            style={MONO_FONT}
                          >
                            {article.category}
                          </span>
                          <span
                            className="inline-flex items-center gap-1.5 text-[10.5px] text-[#5B6675]"
                            style={MONO_FONT}
                          >
                            <Clock className="h-3 w-3" />
                            {article.readTime}
                          </span>
                        </div>

                        <h3
                          className="mt-6 text-[27px] font-normal leading-[1.14] tracking-[-0.015em] text-[#0B2E4E] transition-colors group-hover:text-[#2C76BB] lg:text-[29px]"
                          style={DISPLAY_FONT}
                        >
                          {article.title}
                        </h3>

                        <p className="mt-4 text-[14.5px] leading-[1.68] text-[#4A5563]">
                          {article.subtitle}
                        </p>
                      </div>

                      <div className="mt-8">
                        <p
                          className="text-[10.5px] text-[#5B6675]"
                          style={MONO_FONT}
                        >
                          {article.code} · {article.referenceNote}
                        </p>
                        <div className="mt-4 flex items-center justify-between border-t border-[#D6DBE1] pt-4 text-[10.5px] font-medium tracking-[0.18em] text-[#0B2E4E] uppercase">
                          <span
                            className="inline-flex items-center gap-2"
                            style={MONO_FONT}
                          >
                            <BookOpen className="h-3.5 w-3.5 text-[#1DB844]" />
                            Leer apunte
                          </span>
                          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                        </div>
                      </div>
                    </button>
                  </motion.article>
                ))}
              </div>
            </div>
          </section>

          {/* 7. CONFIDENTIAL CONSULTATION SUMMARY GENERATOR (#0A0E14) */}
          <section
            id="consulta"
            aria-labelledby="consulta-heading"
            className="bg-[#0A0E14] text-white"
          >
            <div className="mx-auto max-w-[1400px] px-5 pt-24 pb-16 sm:px-8 sm:pt-28 lg:px-12 lg:pt-32">
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.65, ease: EASE_EDITORIAL }}
                className="flex flex-col gap-6 border-b border-white/15 pb-10 lg:flex-row lg:items-end lg:justify-between"
              >
                <div className="max-w-[700px]">
                  <p
                    className="text-[11px] tracking-[0.2em] text-[#8FC1EE] uppercase"
                    style={MONO_FONT}
                  >
                    05 / Consulta Privada
                  </p>
                  <h2
                    id="consulta-heading"
                    className="mt-3 text-[clamp(2.25rem,4.1vw,3.9rem)] font-normal leading-[1.05] tracking-[-0.02em] text-white"
                    style={DISPLAY_FONT}
                  >
                    Genere una ficha confidencial antes de contactarnos
                  </h2>
                </div>
                <p className="max-w-[40ch] text-[14.5px] leading-[1.68] text-white/70">
                  Estructure su consulta en segundos y compártala directamente
                  por correo institucional o WhatsApp. Todo se procesa de forma
                  local en su navegador.
                </p>
              </motion.div>

              <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
                {/* Form column */}
                <form
                  onSubmit={handleGenerateDossier}
                  className="space-y-8 lg:col-span-7"
                >
                  <AnimatePresence>
                    {requestedContext && (
                      <motion.div
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        className="flex items-center justify-between gap-4 border border-[#1DB844]/40 bg-[#1DB844]/10 px-4 py-3 text-[12.5px] text-white/90"
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#1DB844]" />
                          <span>Preselección activa: {requestedContext}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setRequestedContext(null)}
                          className="text-[11px] text-white/70 underline underline-offset-2 hover:text-white"
                        >
                          Limpiar
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Step 01: Client type */}
                  <fieldset>
                    <div className="flex items-baseline justify-between">
                      <legend className="text-[12px] font-medium tracking-[0.14em] text-white uppercase">
                        Tipo de solicitante
                      </legend>
                      <span
                        className="text-[10.5px] text-white/45"
                        style={MONO_FONT}
                      >
                        01
                      </span>
                    </div>
                    <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {(["Persona natural", "Empresa"] as const).map((type) => {
                        const active = clientType === type;
                        return (
                          <button
                            key={type}
                            type="button"
                            aria-pressed={active}
                            onClick={() => setClientType(type)}
                            className={`flex min-h-[54px] items-center justify-between border px-5 text-left text-[14.5px] transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-[#1DB844] ${
                              active
                                ? "border-[#1DB844] bg-[#0B2E4E] text-white"
                                : "border-white/15 bg-[#0E1621] text-white/75 hover:border-white/40 hover:text-white"
                            }`}
                          >
                            <span>{type}</span>
                            {active && (
                              <Check className="h-4 w-4 shrink-0 text-[#1DB844]" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>

                  {/* Step 02: Practice Area */}
                  <fieldset>
                    <div className="flex items-baseline justify-between">
                      <legend className="text-[12px] font-medium tracking-[0.14em] text-white uppercase">
                        Área de práctica
                      </legend>
                      <span
                        className="text-[10.5px] text-white/45"
                        style={MONO_FONT}
                      >
                        02
                      </span>
                    </div>
                    <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {PRACTICE_AREAS.map((area) => {
                        const active = briefAreaId === area.id;
                        return (
                          <button
                            key={area.id}
                            type="button"
                            aria-pressed={active}
                            onClick={() => {
                              setBriefAreaId(area.id);
                              setDossierGenerated(false);
                            }}
                            className={`flex min-h-[70px] flex-col items-start justify-between border px-5 py-3.5 text-left transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-[#1DB844] ${
                              active
                                ? "border-[#2C76BB] bg-[#0B2E4E] text-white"
                                : "border-white/15 bg-[#0E1621] text-white/75 hover:border-white/40 hover:text-white"
                            }`}
                          >
                            <div className="flex w-full items-center justify-between gap-2">
                              <span
                                className={`text-[10px] tracking-[0.18em] ${
                                  active ? "text-[#1DB844]" : "text-white/45"
                                }`}
                                style={MONO_FONT}
                              >
                                {area.index} · {area.code}
                              </span>
                              {active && (
                                <span className="h-1.5 w-1.5 rounded-full bg-[#1DB844]" />
                              )}
                            </div>
                            <span className="mt-1.5 text-[14.5px] leading-snug">
                              {area.title}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>

                  {/* Step 03: Urgency */}
                  <fieldset>
                    <div className="flex items-baseline justify-between">
                      <legend className="text-[12px] font-medium tracking-[0.14em] text-white uppercase">
                        Nivel de urgencia
                      </legend>
                      <span
                        className="text-[10.5px] text-white/45"
                        style={MONO_FONT}
                      >
                        03
                      </span>
                    </div>
                    <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                      {URGENCY_OPTIONS.map((option) => {
                        const active = urgency === option.value;
                        return (
                          <button
                            key={option.value}
                            type="button"
                            aria-pressed={active}
                            onClick={() => setUrgency(option.value)}
                            className={`flex min-h-[76px] flex-col items-start justify-between border px-4 py-3.5 text-left transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-[#1DB844] ${
                              active
                                ? "border-[#1DB844] bg-[#0B2E4E] text-white"
                                : "border-white/15 bg-[#0E1621] text-white/75 hover:border-white/40 hover:text-white"
                            }`}
                          >
                            <span className="text-[13.5px] font-medium leading-tight">
                              {option.value}
                            </span>
                            <span className="mt-1.5 text-[11.5px] leading-[1.4] text-white/60">
                              {option.hint}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>

                  {/* Step 04: Details */}
                  <div className="grid grid-cols-1 gap-5">
                    <div>
                      <label
                        htmlFor={nameInputId}
                        className="block text-[12px] font-medium tracking-[0.14em] text-white uppercase"
                      >
                        Nombre o razón social (opcional)
                      </label>
                      <input
                        id={nameInputId}
                        type="text"
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                        placeholder="Ej. Gerencia General — Empresa Industrial SAC"
                        className="mt-2.5 h-12 w-full border border-white/15 bg-[#0E1621] px-4 text-[14.5px] text-white placeholder:text-white/35 transition-colors focus:border-[#2C76BB] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor={descriptionInputId}
                        className="block text-[12px] font-medium tracking-[0.14em] text-white uppercase"
                      >
                        Breve contexto reservado
                      </label>
                      <textarea
                        id={descriptionInputId}
                        rows={4}
                        value={briefDescription}
                        onChange={(e) => setBriefDescription(e.target.value)}
                        placeholder="Resuma brevemente la consulta, hito contractual o requerimiento recibido. Evite consignar contraseñas ni datos bancarios sensibles."
                        className="mt-2.5 w-full resize-y border border-white/15 bg-[#0E1621] p-4 text-[14.5px] leading-[1.6] text-white placeholder:text-white/35 transition-colors focus:border-[#2C76BB] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 pt-1">
                    <button
                      type="submit"
                      className="inline-flex min-h-[50px] items-center gap-3 bg-white px-7 text-[11px] font-semibold tracking-[0.18em] text-[#0A0E14] uppercase transition-colors hover:bg-[#F4F5F7] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1DB844]"
                    >
                      <FileText className="h-4 w-4" />
                      <span>Generar ficha confidencial</span>
                    </button>

                    {isCustomized && (
                      <button
                        type="button"
                        onClick={handleResetDossier}
                        className="inline-flex min-h-[44px] items-center gap-2 px-3 text-[11px] tracking-[0.14em] text-white/65 uppercase transition-colors hover:text-white"
                        style={MONO_FONT}
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>Reiniciar</span>
                      </button>
                    )}
                  </div>
                </form>

                {/* Live Private Dossier Card */}
                <aside
                  aria-label="Vista previa de ficha confidencial"
                  className="border border-white/18 bg-[#0E1724] lg:sticky lg:top-[104px] lg:col-span-5"
                >
                  <div className="h-[2px] w-full bg-[#1DB844]" />
                  <div className="p-6 sm:p-7">
                    <div className="flex items-start justify-between gap-4 border-b border-white/15 pb-5">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#1DB844]" />
                          <span
                            className="text-[10px] tracking-[0.2em] text-white/75 uppercase"
                            style={MONO_FONT}
                          >
                            {dossierGenerated
                              ? "Ficha lista para envío"
                              : "Borrador local"}
                          </span>
                        </div>
                        <p
                          className="mt-2 text-[26px] leading-none text-white"
                          style={DISPLAY_FONT}
                        >
                          Dossier de consulta
                        </p>
                      </div>
                      <span
                        className="shrink-0 border border-white/20 bg-[#0B2E4E] px-3 py-1.5 text-[12px] font-medium tracking-[0.08em] text-white"
                        style={MONO_FONT}
                      >
                        {dossierCode}
                      </span>
                    </div>

                    <dl className="divide-y divide-white/10 text-[13px]">
                      <div className="flex justify-between gap-4 py-3">
                        <dt className="text-white/55">Perfil</dt>
                        <dd className="text-right font-medium text-white">
                          {clientType}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-4 py-3">
                        <dt className="text-white/55">Área</dt>
                        <dd className="text-right font-medium text-white">
                          {briefArea.shortTitle}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-4 py-3">
                        <dt className="text-white/55">Urgencia</dt>
                        <dd className="text-right font-medium text-[#8FC1EE]">
                          {urgency}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-4 py-3">
                        <dt className="text-white/55">Referencia</dt>
                        <dd className="text-right text-white/90">
                          {requestedContext || suggestedLawyer.name}
                        </dd>
                      </div>
                    </dl>

                    <div className="mt-5 border border-white/12 bg-[#0A0E14] p-4">
                      <pre
                        className="thin-scroll thin-scroll-dark max-h-[210px] overflow-y-auto whitespace-pre-wrap break-words text-[11.5px] leading-[1.6] text-white/78"
                        style={MONO_FONT}
                      >
                        {dossierSummary}
                      </pre>
                    </div>

                    <div className="mt-6 flex flex-col gap-3">
                      <button
                        type="button"
                        onClick={handleCopyDossier}
                        className="inline-flex min-h-[46px] w-full items-center justify-center gap-2.5 border border-white/75 px-4 text-[10.5px] font-medium tracking-[0.18em] text-white uppercase transition-colors hover:bg-white hover:text-[#0A0E14] focus:outline-none focus-visible:ring-1 focus-visible:ring-[#1DB844]"
                      >
                        {copyState === "copied" ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-[#1DB844]" />
                            <span>Resumen copiado</span>
                          </>
                        ) : copyState === "error" ? (
                          <span>No se pudo copiar</span>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            <span>Copiar resumen</span>
                          </>
                        )}
                      </button>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <a
                          href={mailtoHref}
                          className="inline-flex min-h-[46px] items-center justify-center gap-2 bg-[#2C76BB] px-4 text-[10.5px] font-medium tracking-[0.14em] text-white uppercase transition-colors hover:bg-[#3886cf]"
                        >
                          <Mail className="h-3.5 w-3.5" />
                          <span>Correo</span>
                        </a>
                        <a
                          href={whatsappHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[46px] items-center justify-center gap-2 border border-[#1DB844]/65 bg-[#1DB844]/15 px-4 text-[10.5px] font-medium tracking-[0.14em] text-white uppercase transition-colors hover:bg-[#1DB844]/28"
                        >
                          <MessageSquare className="h-3.5 w-3.5 text-[#1DB844]" />
                          <span>WhatsApp</span>
                        </a>
                      </div>
                    </div>

                    <p className="mt-5 flex items-start gap-2 text-[11.5px] leading-[1.55] text-white/50">
                      <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1DB844]" />
                      <span>
                        Este generador opera de forma local en su navegador: no
                        almacena ni envía datos automáticamente hasta que usted
                        decida compartir el resumen.
                      </span>
                    </p>
                  </div>
                </aside>
              </div>
            </div>
          </section>
        </main>

        {/* SURCO FOOTER (#0A0E14, pb-28 clearance for ProposalFloatingBar) */}
        <footer
          id="contacto"
          className="border-t border-white/12 bg-[#0A0E14] pb-28 text-white"
        >
          <div className="mx-auto max-w-[1400px] px-5 pt-16 sm:px-8 lg:px-12">
            <div className="grid grid-cols-1 gap-10 pb-14 md:grid-cols-2 lg:grid-cols-12 lg:gap-8">
              <div className="lg:col-span-4">
                <a
                  href="#inicio"
                  aria-label="Estudio Caillaux — Volver arriba"
                  className="inline-block"
                >
                  <img
                    src={LOGO_SRC}
                    alt="Estudio Caillaux"
                    width={1024}
                    height={234}
                    className="h-[34px] w-auto object-contain"
                  />
                </a>
                <p className="mt-5 max-w-[36ch] text-[13.5px] leading-[1.7] text-white/62">
                  Asesoría legal integral y estrategias efectivas con estricta
                  confidencialidad para empresas y clientes privados desde
                  Santiago de Surco.
                </p>
              </div>

              <div className="lg:col-span-3">
                <p
                  className="text-[10px] tracking-[0.2em] text-[#8FC1EE] uppercase"
                  style={MONO_FONT}
                >
                  Sede Surco
                </p>
                <address className="mt-4 space-y-2 not-italic text-[14px] leading-[1.6] text-white/80">
                  <p className="flex items-start gap-2.5">
                    <MapPin className="mt-1 h-4 w-4 shrink-0 text-[#1DB844]" />
                    <span>
                      {STUDIO_ADDRESS}
                      <br />
                      <span className="text-white/55">{STUDIO_CITY}</span>
                    </span>
                  </p>
                </address>
              </div>

              <div className="lg:col-span-3">
                <p
                  className="text-[10px] tracking-[0.2em] text-[#8FC1EE] uppercase"
                  style={MONO_FONT}
                >
                  Contacto directo
                </p>
                <div className="mt-4 space-y-3 text-[13.5px]">
                  <a
                    href={STUDIO_PHONE_HREF}
                    className="flex items-center gap-2.5 text-white/88 transition-colors hover:text-white"
                    style={MONO_FONT}
                  >
                    <Phone className="h-3.5 w-3.5 text-[#1DB844]" />
                    <span>{STUDIO_PHONE_DISPLAY}</span>
                  </a>

                  <div className="flex items-center gap-2">
                    <a
                      href={`mailto:${STUDIO_EMAIL}`}
                      className="break-all text-white/82 underline decoration-white/25 underline-offset-4 transition-colors hover:text-white"
                    >
                      {STUDIO_EMAIL}
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      aria-label="Copiar correo de Estudio Caillaux"
                      className="inline-flex h-7 w-7 shrink-0 items-center justify-center border border-white/20 text-white/75 transition-colors hover:border-white hover:text-white"
                    >
                      {emailCopied ? (
                        <Check className="h-3 w-3 text-[#1DB844]" />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                    </button>
                  </div>

                  <a
                    href={STUDIO_WEBSITE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[12.5px] text-white/58 transition-colors hover:text-white"
                  >
                    <span>estudiocaillaux.com</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>

              <div className="lg:col-span-2">
                <p
                  className="text-[10px] tracking-[0.2em] text-[#8FC1EE] uppercase"
                  style={MONO_FONT}
                >
                  Índice
                </p>
                <nav
                  aria-label="Enlaces del pie de página"
                  className="mt-4 flex flex-col gap-2.5"
                >
                  {NAV_ITEMS.map((item) => (
                    <a
                      key={item.href}
                      href={item.href}
                      className="text-[10.5px] tracking-[0.18em] text-white/70 transition-colors hover:text-white"
                      style={MONO_FONT}
                    >
                      {item.label}
                    </a>
                  ))}
                </nav>
              </div>
            </div>

            <div className="flex flex-col gap-3 border-t border-white/10 pt-6 text-[11.5px] leading-[1.6] text-white/48 sm:flex-row sm:items-center sm:justify-between">
              <p>
                © {new Date().getFullYear()} {STUDIO_NAME} · Santiago de Surco,
                Lima.
              </p>
              <p>
                Propuesta conceptual preparada para {STUDIO_NAME} ·{" "}
                <a
                  href={`mailto:${PROPOSAL_CONTACT_EMAIL}`}
                  className="text-white/72 underline decoration-white/25 underline-offset-4 transition-colors hover:text-white"
                >
                  {PROPOSAL_CONTACT_EMAIL}
                </a>
              </p>
            </div>
          </div>
        </footer>

        {/* LAWYER MONOGRAPH BIO DRAWER / MODAL */}
        <AnimatePresence>
          {activeLawyerModal && (
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="lawyer-modal-title"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.24 }}
              onClick={() => setActiveLawyerModal(null)}
              className="fixed inset-0 z-[70] flex items-center justify-end bg-[#0A0E14]/78 backdrop-blur-sm"
            >
              <motion.div
                initial={{ x: "100%" }}
                animate={{ x: 0 }}
                exit={{ x: "100%" }}
                transition={{ duration: 0.36, ease: EASE_EDITORIAL }}
                onClick={(e) => e.stopPropagation()}
                className="thin-scroll flex h-full w-full max-w-[540px] flex-col overflow-y-auto bg-white text-[#0A0E14] shadow-2xl"
              >
                <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#D6DBE1] bg-white/95 px-6 py-4 backdrop-blur-sm">
                  <span
                    className="text-[10.5px] tracking-[0.2em] text-[#2C76BB] uppercase"
                    style={MONO_FONT}
                  >
                    Perfil profesional
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveLawyerModal(null)}
                    aria-label="Cerrar perfil"
                    className="inline-flex h-10 w-10 items-center justify-center border border-[#D6DBE1] text-[#0A0E14] transition-colors hover:border-[#0B2E4E] hover:bg-[#0B2E4E] hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="relative aspect-[6/5] w-full shrink-0 overflow-hidden bg-[#7D8287]">
                  <img
                    src={activeLawyerModal.photo}
                    alt={`${activeLawyerModal.name} — ${activeLawyerModal.role}`}
                    className="h-full w-full origin-top scale-[1.02] object-cover object-top"
                  />
                </div>

                <div className="flex flex-1 flex-col p-7 sm:p-9">
                  <div className="flex items-center gap-2.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#1DB844]" />
                    <span
                      className="text-[10.5px] font-medium tracking-[0.18em] text-[#2C76BB] uppercase"
                      style={MONO_FONT}
                    >
                      {activeLawyerModal.role} ·{" "}
                      {activeLawyerModal.specialtyLabel}
                    </span>
                  </div>

                  <h3
                    id="lawyer-modal-title"
                    className="mt-3 text-[34px] font-normal leading-[1.08] tracking-[-0.015em] text-[#0B2E4E] sm:text-[38px]"
                    style={DISPLAY_FONT}
                  >
                    {activeLawyerModal.name}
                  </h3>

                  <p className="mt-5 text-[15px] leading-[1.72] text-[#3D4754]">
                    {activeLawyerModal.summary}
                  </p>

                  <p className="mt-4 border-l-2 border-[#0B2E4E] pl-4 text-[14.5px] italic leading-[1.65] text-[#4A5563]">
                    {activeLawyerModal.approach}
                  </p>

                  <div className="mt-7 flex flex-wrap gap-2">
                    {activeLawyerModal.focusTags.map((tag) => (
                      <span
                        key={tag}
                        className="border border-[#D6DBE1] bg-[#F4F5F7] px-3 py-1.5 text-[10.5px] tracking-[0.12em] text-[#0B2E4E] uppercase"
                        style={MONO_FONT}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <div className="mt-8 border-t border-[#D6DBE1] pt-6">
                    <p
                      className="text-[10.5px] tracking-[0.18em] text-[#5B6675] uppercase"
                      style={MONO_FONT}
                    >
                      Líneas de intervención
                    </p>
                    <ul className="mt-4 space-y-3">
                      {activeLawyerModal.responsibilities.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-3 text-[14px] leading-[1.6] text-[#3D4754]"
                        >
                          <Check className="mt-1 h-3.5 w-3.5 shrink-0 text-[#1DB844]" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-10 flex flex-col gap-3 pt-4">
                    <button
                      type="button"
                      onClick={() => {
                        const lawyer = activeLawyerModal;
                        setActiveLawyerModal(null);
                        scrollToConsulta(
                          lawyer.primaryAreaId,
                          `Reunión solicitada con ${lawyer.name}`
                        );
                      }}
                      className="inline-flex min-h-[50px] w-full items-center justify-center gap-2.5 bg-[#0B2E4E] px-6 text-[11px] font-semibold tracking-[0.18em] text-white uppercase transition-colors hover:bg-[#0A0E14]"
                    >
                      <span>Solicitar reunión</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>

                    <a
                      href={`mailto:${STUDIO_EMAIL}?subject=${encodeURIComponent(
                        `Solicitud de reunión — ${activeLawyerModal.name}`
                      )}`}
                      className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 border border-[#D6DBE1] px-6 text-[11px] font-medium tracking-[0.16em] text-[#0B2E4E] uppercase transition-colors hover:border-[#0B2E4E]"
                    >
                      <Mail className="h-3.5 w-3.5" />
                      <span>Escribir a recepción</span>
                    </a>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ARTICLE EXECUTIVE BRIEFING MODAL */}
        <AnimatePresence>
          {activeArticleModal && (
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="article-modal-title"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.24 }}
              onClick={() => setActiveArticleModal(null)}
              className="fixed inset-0 z-[70] flex items-center justify-center bg-[#0A0E14]/82 p-4 backdrop-blur-sm sm:p-6"
            >
              <motion.article
                initial={{ opacity: 0, y: 20, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 16, scale: 0.98 }}
                transition={{ duration: 0.3, ease: EASE_EDITORIAL }}
                onClick={(e) => e.stopPropagation()}
                className="thin-scroll flex max-h-[90vh] w-full max-w-[760px] flex-col overflow-y-auto border border-[#D6DBE1] bg-white text-[#0A0E14] shadow-2xl"
              >
                <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#D6DBE1] bg-white/95 px-6 py-4 backdrop-blur-sm sm:px-8">
                  <div className="flex flex-wrap items-center gap-3">
                    <span
                      className="text-[10.5px] font-medium tracking-[0.18em] text-[#2C76BB] uppercase"
                      style={MONO_FONT}
                    >
                      {activeArticleModal.category}
                    </span>
                    <span className="text-[#D6DBE1]">·</span>
                    <span
                      className="text-[10.5px] text-[#5B6675]"
                      style={MONO_FONT}
                    >
                      {activeArticleModal.readTime}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveArticleModal(null)}
                    aria-label="Cerrar artículo"
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center border border-[#D6DBE1] text-[#0A0E14] transition-colors hover:border-[#0B2E4E] hover:bg-[#0B2E4E] hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="p-6 sm:p-10">
                  <p
                    className="text-[11px] tracking-[0.12em] text-[#5B6675]"
                    style={MONO_FONT}
                  >
                    {activeArticleModal.code} ·{" "}
                    {activeArticleModal.referenceNote}
                  </p>

                  <h3
                    id="article-modal-title"
                    className="mt-3 text-[clamp(2rem,3.6vw,2.9rem)] font-normal leading-[1.08] tracking-[-0.015em] text-[#0B2E4E]"
                    style={DISPLAY_FONT}
                  >
                    {activeArticleModal.title}
                  </h3>

                  <p className="mt-4 text-[16.5px] leading-[1.6] text-[#4A5563]">
                    {activeArticleModal.subtitle}
                  </p>

                  <div className="my-8 h-px w-full bg-[#D6DBE1]" />

                  <div className="space-y-4 text-[15.5px] leading-[1.78] text-[#2E3742]">
                    {activeArticleModal.context.map((paragraph) => (
                      <p key={paragraph}>{paragraph}</p>
                    ))}
                  </div>

                  <div className="mt-9 space-y-6">
                    <p
                      className="text-[10.5px] font-medium tracking-[0.2em] text-[#0B2E4E] uppercase"
                      style={MONO_FONT}
                    >
                      Puntos clave para gerencia y directorio
                    </p>
                    {activeArticleModal.keyPoints.map((point, idx) => (
                      <div
                        key={point.heading}
                        className="border-l-2 border-[#2C76BB] pl-5"
                      >
                        <h4
                          className="text-[22px] font-normal text-[#0B2E4E]"
                          style={DISPLAY_FONT}
                        >
                          {idx + 1}. {point.heading}
                        </h4>
                        <p className="mt-2 text-[14.5px] leading-[1.7] text-[#3D4754]">
                          {point.detail}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-9 border border-[#D6DBE1] bg-[#F4F5F7] p-6">
                    <p
                      className="text-[10.5px] font-medium tracking-[0.2em] text-[#0B2E4E] uppercase"
                      style={MONO_FONT}
                    >
                      Lista de verificación preventiva
                    </p>
                    <ul className="mt-4 space-y-3">
                      {activeArticleModal.checklist.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-3 text-[14px] leading-[1.6] text-[#3D4754]"
                        >
                          <Check className="mt-1 h-3.5 w-3.5 shrink-0 text-[#1DB844]" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-9 flex flex-col gap-3 border-t border-[#D6DBE1] pt-6 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-[12px] text-[#5B6675]">
                      Contenido informativo general; no sustituye una evaluación
                      legal particular.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        const article = activeArticleModal;
                        setActiveArticleModal(null);
                        scrollToConsulta(
                          article.relatedAreaId,
                          `Consulta vinculada a ${article.code}: ${article.category}`
                        );
                      }}
                      className="inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 bg-[#0B2E4E] px-6 text-[10.5px] font-semibold tracking-[0.18em] text-white uppercase transition-colors hover:bg-[#0A0E14]"
                    >
                      <span>Consultar este tema</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </motion.article>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
