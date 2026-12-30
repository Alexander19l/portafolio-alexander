'use client';

import { useMemo, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  CalendarCheck2,
  Cat,
  Check,
  CheckSquare,
  ClipboardCheck,
  Copy,
  Dog,
  Droplets,
  Eye,
  Mail,
  MapPin,
  Menu,
  Phone,
  ScanEye,
  ShieldAlert,
  Square,
  Stethoscope,
  X,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

type SpeciesId = 'gato' | 'perro';
type SignId =
  | 'ojo_rojo'
  | 'lagrimeo'
  | 'opacidad'
  | 'cierre_golpe'
  | 'control';
type OnsetId = 'hoy' | 'dos_cinco_dias' | 'mas_semana';
type UrgencyTier = 'alta' | 'programada' | 'preventivo';

interface ClinicalFocusItem {
  number: string;
  title: string;
  tag: string;
  description: string;
  detail: string;
  icon: LucideIcon;
}

interface SignOption {
  id: SignId;
  label: string;
  hint: string;
  icon: LucideIcon;
}

interface OnsetOption {
  id: OnsetId;
  label: string;
  shortLabel: string;
}

interface TierMeta {
  badge: string;
  headline: string;
  barClass: string;
  panelClass: string;
  badgeClass: string;
  dotClass: string;
  iconColorClass: string;
}

interface ChecklistItem {
  id: string;
  text: string;
}

interface NavLinkItem {
  href: string;
  label: string;
}

const CONTACT = {
  brand: 'Ophthalmo Pet',
  specialty: 'Oftalmología Veterinaria',
  addressLine: 'Av. Juan de Aliaga 733',
  districtLine: 'Magdalena del Mar, Lima',
  fullAddress: 'Av. Juan de Aliaga 733, Magdalena del Mar, Lima',
  phoneDisplay: '+51 998 708 811',
  phoneHref: 'tel:+51998708811',
  primaryEmail: 'informes@ophthalmopetperu.com',
  secondaryEmail: 'citas@ophthalmopetperu.com',
  siteDisplay: 'www.ophthalmopetperu.com',
  siteHref: 'https://www.ophthalmopetperu.com',
  authorEmail: 'gatodurmiendo1342@gmail.com',
} as const;

const NAV_LINKS: readonly NavLinkItem[] = [
  { href: '#especialidad', label: 'Especialidad' },
  { href: '#triaje', label: 'Triaje ocular' },
  { href: '#citas', label: 'Citas' },
];

const CLINICAL_FOCUS: readonly ClinicalFocusItem[] = [
  {
    number: '01',
    title: 'Oftalmología veterinaria especializada',
    tag: 'Atención dedicada',
    description:
      'Enfoque exclusivo en la salud ocular de perros y gatos, con un manejo pausado y ambiente sereno pensado para reducir el estrés durante la revisión.',
    detail: 'Evaluación individual según especie, edad y antecedentes.',
    icon: Stethoscope,
  },
  {
    number: '02',
    title: 'Evaluación clínica con lámpara de hendidura',
    tag: 'Biomicroscopía',
    description:
      'Observación detallada con aumento e iluminación dirigida para examinar párpados, conjuntiva, córnea, cámara anterior y cristalino sin molestias.',
    detail: 'Permite reconocer cambios sutiles que pasan inadvertidos a simple vista.',
    icon: ScanEye,
  },
  {
    number: '03',
    title: 'Diagnóstico y tratamiento ocular',
    tag: 'Criterio médico',
    description:
      'Antes de indicar cualquier colirio o terapia, determinamos la causa de la molestia y te explicamos con claridad cómo cuidar cada ojo en casa.',
    detail: 'Evita la automedicación y las gotas inadecuadas para cada lesión.',
    icon: Droplets,
  },
  {
    number: '04',
    title: 'Control y seguimiento para perros y gatos',
    tag: 'Evolución continua',
    description:
      'Acompañamiento cercano mediante controles programados para verificar la recuperación, ajustar indicaciones y resguardar el bienestar visual.',
    detail: 'Coordinación clara en cada etapa del tratamiento ocular.',
    icon: CalendarCheck2,
  },
];

const SPECIES_OPTIONS: readonly {
  id: SpeciesId;
  label: string;
  article: string;
  note: string;
  transportTip: string;
  icon: LucideIcon;
}[] = [
  {
    id: 'gato',
    label: 'Gato',
    article: 'mi gato',
    note: 'En felinos, las molestias oculares suelen manifestarse con cambios discretos como entrecerrar un ojo o buscar lugares con menos luz.',
    transportTip:
      'Trasladarlo en una transportadora rígida cubierta con una manta ligera para bajar el estrés y evitar la luz directa.',
    icon: Cat,
  },
  {
    id: 'perro',
    label: 'Perro',
    article: 'mi perro',
    note: 'En caninos, conviene observar si el signo apareció después de un paseo, juego o baño, y vigilar si intenta frotarse el rostro.',
    transportTip:
      'Si intenta rascarse o frotarse contra muebles, considerar un collar isabelino rígido durante el traslado.',
    icon: Dog,
  },
];

const SIGN_OPTIONS: readonly SignOption[] = [
  {
    id: 'ojo_rojo',
    label: 'Ojo rojo o inflamado',
    hint: 'Vasos marcados, hinchazón palpebral o sensibilidad a la luz',
    icon: AlertCircle,
  },
  {
    id: 'lagrimeo',
    label: 'Lagrimeo / secreción',
    hint: 'Humedad constante, legañas espesas o manchado alrededor del ojo',
    icon: Droplets,
  },
  {
    id: 'opacidad',
    label: 'Opacidad o nubosidad',
    hint: 'Velo blanco, azulado o pérdida de transparencia en el ojo',
    icon: Eye,
  },
  {
    id: 'cierre_golpe',
    label: 'Cierre del párpado o golpe',
    hint: 'Parpadeo continuo, ojo entrecerrado, rasguño o traumatismo',
    icon: ShieldAlert,
  },
  {
    id: 'control',
    label: 'Control preventivo',
    hint: 'Revisión de rutina, seguimiento o evaluación por edad',
    icon: ClipboardCheck,
  },
];

const ONSET_OPTIONS: readonly OnsetOption[] = [
  { id: 'hoy', label: 'Hoy / repentino', shortLabel: 'Hoy / repentino' },
  { id: 'dos_cinco_dias', label: '2–5 días', shortLabel: '2–5 días' },
  { id: 'mas_semana', label: 'Más de una semana', shortLabel: 'Más de una semana' },
];

const TIER_META: Record<UrgencyTier, TierMeta> = {
  alta: {
    badge: 'Prioridad alta — evaluación pronta',
    headline: 'Conviene coordinar una revisión ocular sin demora',
    barClass: 'bg-[#9B4A2B]',
    panelClass: 'border-[#D7B4A3] bg-[#FBF3ED]',
    badgeClass: 'border-[#D7B4A3] bg-[#F5E5DA] text-[#7A341A]',
    dotClass: 'bg-[#9B4A2B]',
    iconColorClass: 'text-[#9B4A2B]',
  },
  programada: {
    badge: 'Evaluación programada recomendada',
    headline: 'Recomendamos agendar una consulta con lámpara de hendidura',
    barClass: 'bg-[#B07D3E]',
    panelClass: 'border-[#DCC6A2] bg-[#FBF6EC]',
    badgeClass: 'border-[#DCC6A2] bg-[#F3E7D2] text-[#6E4A1B]',
    dotClass: 'bg-[#B07D3E]',
    iconColorClass: 'text-[#8C612B]',
  },
  preventivo: {
    badge: 'Control preventivo',
    headline: 'Ideal para un chequeo ocular sereno y planificado',
    barClass: 'bg-[#213832]',
    panelClass: 'border-[#B8C7C1] bg-[#EDF2EF]',
    badgeClass: 'border-[#B8C7C1] bg-[#DFEAE5] text-[#213832]',
    dotClass: 'bg-[#213832]',
    iconColorClass: 'text-[#213832]',
  },
};

const SPECIES_OFFSET: Record<SpeciesId, number> = {
  gato: 0,
  perro: 15,
};

const SIGN_OFFSET: Record<SignId, number> = {
  ojo_rojo: 0,
  lagrimeo: 3,
  opacidad: 6,
  cierre_golpe: 9,
  control: 12,
};

const ONSET_OFFSET: Record<OnsetId, number> = {
  hoy: 0,
  dos_cinco_dias: 1,
  mas_semana: 2,
};

function getReferenceCode(
  species: SpeciesId,
  sign: SignId,
  onset: OnsetId,
): string {
  const num =
    602 + SPECIES_OFFSET[species] + SIGN_OFFSET[sign] + ONSET_OFFSET[onset];
  return `OPH-MM-${num}`;
}

function getGuidance(
  sign: SignId,
  onset: OnsetId,
): { tier: UrgencyTier; explanation: string; watchNote: string } {
  if (sign === 'cierre_golpe') {
    return {
      tier: 'alta',
      explanation:
        'Mantener el ojo cerrado, parpadear con insistencia o haber sufrido un golpe puede indicar dolor corneal o una lesión superficial que necesita revisión pronta.',
      watchNote:
        'Evita abrir los párpados a la fuerza y resguarda el ojo en un ambiente con luz suave hasta llegar a consulta.',
    };
  }

  if (sign === 'control') {
    return {
      tier: 'preventivo',
      explanation:
        'Una evaluación preventiva permite revisar la transparencia corneal, la película lagrimal y la respuesta ocular en calma, creando una base clara para futuros controles.',
      watchNote:
        'Si antes de la cita notas dolor, enrojecimiento brusco o cierre del párpado, solicita adelantar la atención.',
    };
  }

  if (sign === 'opacidad') {
    if (onset === 'hoy') {
      return {
        tier: 'alta',
        explanation:
          'Una opacidad o nubosidad que aparece de un día para otro merece evaluación pronta para diferenciar inflamación, edema corneal u otras alteraciones agudas.',
        watchNote:
          'Evita alumbrar el ojo repetidamente con linterna o flash del celular.',
      };
    }
    return {
      tier: 'programada',
      explanation:
        'La pérdida progresiva de transparencia en la córnea o el cristalino requiere observación con lámpara de hendidura para definir su origen y seguimiento adecuado.',
      watchNote:
        'Si la nubosidad aumenta rápido o se suma enrojecimiento y molestia, coordina una evaluación prioritaria.',
    };
  }

  if (sign === 'ojo_rojo') {
    if (onset === 'hoy') {
      return {
        tier: 'alta',
        explanation:
          'Un enrojecimiento o inflamación de inicio repentino conviene evaluarlo pronto para descartar irritación severa, lesión superficial o inflamación interna.',
        watchNote:
          'Toma una foto sin flash con luz natural para mostrar la evolución si cambia antes de la cita.',
      };
    }
    return {
      tier: 'programada',
      explanation:
        'Cuando el enrojecimiento lleva varios días, una revisión especializada permite identificar la causa exacta y elegir un tratamiento seguro sin recurrir a gotas genéricas.',
      watchNote:
        'Si empieza a cerrar el ojo, muestra dolor o sensibilidad marcada a la luz, adelanta la consulta.',
    };
  }

  // lagrimeo
  return {
    tier: 'programada',
    explanation:
      onset === 'mas_semana'
        ? 'El lagrimeo o secreción persistente suele relacionarse con irritación crónica, alteración lagrimal o roce palpebral. Una consulta programada ayuda a resolver el origen.'
        : 'Una secreción o lagrimeo reciente conviene evaluarlo de forma programada para revisar la superficie ocular y orientar la higiene y terapia indicadas.',
    watchNote:
      'Si la secreción se acompaña de ojo cerrado, inflamación súbita o golpe previo, prioriza una evaluación pronta.',
  };
}

function buildChecklist(
  species: SpeciesId,
  sign: SignId,
  tier: UrgencyTier,
): readonly ChecklistItem[] {
  const speciesOption =
    SPECIES_OPTIONS.find((item) => item.id === species) ?? SPECIES_OPTIONS[0];

  const items: ChecklistItem[] = [
    {
      id: 'no-automedicar',
      text: 'No automedicar ni aplicar gotas o colirios guardados en casa sin evaluación previa.',
    },
    {
      id: 'no-frotar',
      text: 'Evitar que tu mascota se frote, rasque o golpee el ojo afectado.',
    },
  ];

  if (sign === 'lagrimeo') {
    items.push({
      id: 'higiene-suave',
      text: 'Si limpias el borde externo, usa gasa estéril con suero fisiológico sin tocar el globo ocular ni retirar toda la secreción justo antes de la cita.',
    });
  } else {
    items.push({
      id: 'antecedentes',
      text: 'Lleva los frascos o fotos de cualquier producto ocular aplicado en las últimas semanas.',
    });
  }

  if (tier === 'alta') {
    items.push({
      id: 'luz-suave',
      text: 'Mantener un ambiente tranquilo y con luz tenue mientras coordinas la atención.',
    });
  }

  items.push({
    id: `traslado-${species}`,
    text: speciesOption.transportTip,
  });

  return items;
}

const EASE_SERENE: readonly [number, number, number, number] = [
  0.22, 1, 0.36, 1,
];

export function OphthalmoPetProposal() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [species, setSpecies] = useState<SpeciesId>('gato');
  const [sign, setSign] = useState<SignId>('ojo_rojo');
  const [onset, setOnset] = useState<OnsetId>('hoy');
  const [petName, setPetName] = useState('');
  const [checkedIds, setCheckedIds] = useState<Record<string, boolean>>({});
  const [copiedKey, setCopiedKey] = useState<
    'message' | 'phone' | 'email' | null
  >(null);

  const speciesOption =
    SPECIES_OPTIONS.find((item) => item.id === species) ?? SPECIES_OPTIONS[0];
  const signOption =
    SIGN_OPTIONS.find((item) => item.id === sign) ?? SIGN_OPTIONS[0];
  const onsetOption =
    ONSET_OPTIONS.find((item) => item.id === onset) ?? ONSET_OPTIONS[0];

  const referenceCode = useMemo(
    () => getReferenceCode(species, sign, onset),
    [species, sign, onset],
  );

  const guidance = useMemo(() => getGuidance(sign, onset), [sign, onset]);
  const tierMeta = TIER_META[guidance.tier];

  const checklist = useMemo(
    () => buildChecklist(species, sign, guidance.tier),
    [species, sign, guidance.tier],
  );

  const readyMessage = useMemo(() => {
    const cleanPetName = petName.trim();
    const subjectPet = cleanPetName
      ? `${speciesOption.article} ${cleanPetName}`
      : speciesOption.article;

    return [
      `Hola, equipo de ${CONTACT.brand} (Magdalena del Mar).`,
      `Quisiera coordinar una evaluación ocular para ${subjectPet}.`,
      `Signo principal observado: ${signOption.label}.`,
      `Tiempo de evolución: ${onsetOption.label}.`,
      `Orientación inicial: ${tierMeta.badge}.`,
      `Referencia: ${referenceCode}.`,
      'Agradezco que me indiquen disponibilidad para la consulta.',
    ].join('\n');
  }, [
    petName,
    speciesOption.article,
    signOption.label,
    onsetOption.label,
    tierMeta.badge,
    referenceCode,
  ]);

  const mailtoHref = useMemo(() => {
    const subject = encodeURIComponent(
      `Solicitud de evaluación ocular — ${referenceCode} (${speciesOption.label})`,
    );
    const body = encodeURIComponent(readyMessage);
    return `mailto:${CONTACT.primaryEmail}?subject=${subject}&body=${body}`;
  }, [referenceCode, speciesOption.label, readyMessage]);

  function handleNavClick(href: string) {
    setMobileMenuOpen(false);
    const targetId = href.replace('#', '');
    const el = document.getElementById(targetId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function handleToggleCheck(id: string) {
    setCheckedIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  }

  async function handleCopy(
    value: string,
    key: 'message' | 'phone' | 'email',
  ) {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((current) => (current === key ? null : current));
      }, 2200);
    } catch {
      const textArea = document.createElement('textarea');
      textArea.value = value;
      textArea.setAttribute('readonly', 'true');
      textArea.style.position = 'fixed';
      textArea.style.opacity = '0';
      document.body.appendChild(textArea);
      textArea.select();
      try {
        document.execCommand('copy');
        setCopiedKey(key);
        window.setTimeout(() => {
          setCopiedKey((current) => (current === key ? null : current));
        }, 2200);
      } finally {
        document.body.removeChild(textArea);
      }
    }
  }

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="min-h-screen overflow-x-clip bg-[#F5F2EB] text-[#213832] selection:bg-[#213832] selection:text-[#F5F2EB]"
        style={{ fontFamily: 'var(--font-dm-sans), sans-serif' }}
      >
        {/* Sticky serene navbar */}
        <header className="sticky top-0 z-40 border-b border-[#D8D1C3] bg-[#F5F2EB]/92 backdrop-blur-md">
          <div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
            <a
              href="#inicio"
              onClick={(event) => {
                event.preventDefault();
                handleNavClick('#inicio');
              }}
              className="flex min-w-0 items-center gap-3 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#213832]"
            >
              <span
                className="flex h-9 w-9 shrink-0 items-center justify-center border border-[#213832]/30 bg-[#FAF8F3] text-[#213832]"
                aria-hidden="true"
              >
                <Eye className="h-[18px] w-[18px] stroke-[1.5]" />
              </span>
              <span className="min-w-0 leading-none">
                <span
                  className="block truncate text-[1.125rem] font-medium tracking-[-0.02em] text-[#213832]"
                  style={{ fontFamily: 'var(--font-newsreader), Georgia, serif' }}
                >
                  {CONTACT.brand}
                </span>
                <span
                  className="mt-0.5 block truncate text-[0.625rem] uppercase tracking-[0.16em] text-[#4F5753]"
                  style={{ fontFamily: 'var(--font-mono), monospace' }}
                >
                  {CONTACT.specialty}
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
                  onClick={(event) => {
                    event.preventDefault();
                    handleNavClick(link.href);
                  }}
                  className="whitespace-nowrap text-sm font-medium text-[#4F5753] transition-colors hover:text-[#213832] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#213832]"
                >
                  {link.label}
                </a>
              ))}
              <button
                type="button"
                onClick={() => handleNavClick('#triaje')}
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 whitespace-nowrap border border-[#213832] bg-[#213832] px-4 py-2 text-xs font-medium tracking-[0.04em] text-[#F5F2EB] transition-colors hover:bg-[#172824] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#213832]"
              >
                <span>Evaluar signo</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </nav>

            <button
              type="button"
              aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
              aria-expanded={mobileMenuOpen}
              aria-controls="ophthalmo-mobile-drawer"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center border border-[#C9C1B0] bg-[#FAF8F3] text-[#213832] transition-colors hover:bg-[#ECE8DF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#213832] md:hidden"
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
              <motion.nav
                id="ophthalmo-mobile-drawer"
                aria-label="Menú móvil"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.24, ease: EASE_SERENE }}
                className="overflow-hidden border-t border-[#D8D1C3] bg-[#FAF8F3] md:hidden"
              >
                <div className="flex flex-col divide-y divide-[#E4DEC9] px-5 py-2">
                  {NAV_LINKS.map((link) => (
                    <button
                      key={link.href}
                      type="button"
                      onClick={() => handleNavClick(link.href)}
                      className="flex min-h-[48px] w-full cursor-pointer items-center justify-between py-3 text-left text-[0.95rem] font-medium text-[#213832]"
                    >
                      <span>{link.label}</span>
                      <ArrowRight
                        className="h-4 w-4 text-[#8C612B]"
                        aria-hidden="true"
                      />
                    </button>
                  ))}
                  <div className="py-4">
                    <button
                      type="button"
                      onClick={() => handleNavClick('#triaje')}
                      className="flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 bg-[#213832] px-4 py-3 text-sm font-medium text-[#F5F2EB] transition-colors hover:bg-[#172824]"
                    >
                      <span>Iniciar triaje ocular</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </motion.nav>
            )}
          </AnimatePresence>
        </header>

        <main>
          {/* Atlas-grade hero */}
          <section
            id="inicio"
            className="scroll-mt-24 px-5 pt-10 pb-14 sm:px-8 md:pt-14 md:pb-20 lg:pt-16 lg:pb-24"
          >
            <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: EASE_SERENE }}
                className="lg:col-span-6"
              >
                <div className="flex items-center gap-3">
                  <span
                    className="h-px w-8 shrink-0 bg-[#B07D3E]"
                    aria-hidden="true"
                  />
                  <span
                    className="text-[0.7rem] uppercase tracking-[0.18em] text-[#7E5520]"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    Magdalena del Mar · Lima
                  </span>
                </div>

                <h1
                  className="mt-5 text-[2.2rem] leading-[1.09] font-normal tracking-[-0.022em] text-[#213832] sm:text-[2.85rem] lg:text-[3.35rem]"
                  style={{ fontFamily: 'var(--font-newsreader), Georgia, serif' }}
                >
                  Cuidado ocular especializado para perros y gatos en Magdalena
                  del Mar
                </h1>

                <p className="mt-5 max-w-xl text-[1.02rem] leading-[1.68] text-[#5C6460]">
                  Atención veterinaria dedicada a la salud visual. Evaluamos cada
                  caso con lámpara de hendidura en un entorno tranquilo, para
                  brindarte un diagnóstico claro, tratamiento oportuno y
                  seguimiento cercano.
                </p>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <button
                    type="button"
                    onClick={() => handleNavClick('#triaje')}
                    className="inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-2.5 bg-[#213832] px-6 py-3 text-sm font-medium tracking-[0.02em] text-[#F5F2EB] transition-colors hover:bg-[#172824] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#213832]"
                  >
                    <span>Iniciar triaje ocular</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNavClick('#citas')}
                    className="inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-2 border border-[#BFC4BF] bg-transparent px-6 py-3 text-sm font-medium text-[#213832] transition-colors hover:border-[#213832] hover:bg-[#FAF8F3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#213832]"
                  >
                    <span>Datos de cita y sede</span>
                  </button>
                </div>

                {/* Factual hairline specification row */}
                <dl className="mt-10 grid grid-cols-1 gap-4 border-t border-[#D8D1C3] pt-6 sm:grid-cols-3 sm:gap-5">
                  <div>
                    <dt
                      className="text-[0.65rem] uppercase tracking-[0.14em] text-[#5C6460]"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      Pacientes
                    </dt>
                    <dd className="mt-1 text-sm font-medium text-[#213832]">
                      Perros y gatos
                    </dd>
                  </div>
                  <div>
                    <dt
                      className="text-[0.65rem] uppercase tracking-[0.14em] text-[#5C6460]"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      Dirección
                    </dt>
                    <dd className="mt-1 text-sm font-medium text-[#213832]">
                      Av. Juan de Aliaga 733
                    </dd>
                  </div>
                  <div>
                    <dt
                      className="text-[0.65rem] uppercase tracking-[0.14em] text-[#5C6460]"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      Teléfono
                    </dt>
                    <dd className="mt-1 text-sm font-medium text-[#213832]">
                      <a
                        href={CONTACT.phoneHref}
                        className="underline decoration-[#B07D3E]/60 underline-offset-4 transition-colors hover:text-[#7E5520]"
                      >
                        {CONTACT.phoneDisplay}
                      </a>
                    </dd>
                  </div>
                </dl>
              </motion.div>

              <motion.figure
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.72, delay: 0.1, ease: EASE_SERENE }}
                className="lg:col-span-6"
              >
                <div className="border border-[#D5CEC0] bg-[#FAF8F3] p-2.5 sm:p-3">
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#D8DBD3]">
                    <img
                      src="/images/propuestas/ophthalmo-pet.webp"
                      alt="Gato atigrado tranquilo sobre mesa clínica junto a una lámpara de hendidura en consulta oftalmológica veterinaria"
                      className="h-full w-full object-cover object-[48%_40%]"
                    />
                  </div>
                  <figcaption className="mt-2.5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-t border-[#E4DEC9] px-1 pt-2.5">
                    <span
                      className="text-[0.875rem] italic text-[#213832]"
                      style={{ fontFamily: 'var(--font-newsreader), Georgia, serif' }}
                    >
                      Exploración serena con lámpara de hendidura
                    </span>
                    <span
                      className="text-[0.625rem] uppercase tracking-[0.16em] text-[#5C6460]"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      Lámina 01 · Consultorio
                    </span>
                  </figcaption>
                </div>
              </motion.figure>
            </div>
          </section>

          {/* Clinical Focus Grid */}
          <section
            id="especialidad"
            className="scroll-mt-24 border-t border-[#D8D1C3] bg-[#F5F2EB] px-5 py-16 sm:px-8 md:py-24"
          >
            <div className="mx-auto max-w-6xl">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.5, ease: EASE_SERENE }}
                className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between"
              >
                <div className="max-w-2xl">
                  <p
                    className="text-[0.7rem] uppercase tracking-[0.18em] text-[#7E5520]"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    01 / Especialidad
                  </p>
                  <h2
                    className="mt-3 text-[1.95rem] leading-[1.14] font-normal tracking-[-0.02em] text-[#213832] sm:text-[2.45rem]"
                    style={{ fontFamily: 'var(--font-newsreader), Georgia, serif' }}
                  >
                    Diagnóstico visual preciso, con tiempo y calma
                  </h2>
                </div>
                <p className="max-w-md text-[0.95rem] leading-[1.65] text-[#5C6460]">
                  Cada revisión ocular se apoya en observación clínica dedicada,
                  explicaciones comprensibles y un plan de cuidado ajustado a tu
                  mascota.
                </p>
              </motion.div>

              <div className="mt-10 grid grid-cols-1 gap-px border border-[#D5CEC0] bg-[#D5CEC0] md:mt-12 md:grid-cols-2">
                {CLINICAL_FOCUS.map((item, index) => {
                  const Icon = item.icon;
                  return (
                    <motion.article
                      key={item.number}
                      initial={{ opacity: 0, y: 12 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 'some' }}
                      transition={{
                        duration: 0.45,
                        delay: index * 0.06,
                        ease: EASE_SERENE,
                      }}
                      className="group relative flex flex-col justify-between bg-[#FAF8F3] p-7 transition-colors duration-300 hover:bg-[#F3EFE6] sm:p-9"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-4">
                          <span
                            className="flex h-10 w-10 shrink-0 items-center justify-center border border-[#D5CEC0] bg-[#F5F2EB] text-[#213832] transition-colors group-hover:border-[#B07D3E]/70 group-hover:text-[#7E5520]"
                            aria-hidden="true"
                          >
                            <Icon className="h-[19px] w-[19px] stroke-[1.5]" />
                          </span>
                          <span
                            className="text-[0.68rem] tracking-[0.14em] text-[#5C6460]"
                            style={{ fontFamily: 'var(--font-mono), monospace' }}
                          >
                            {item.number}
                          </span>
                        </div>

                        <h3
                          className="mt-6 text-[1.45rem] leading-[1.22] font-normal tracking-[-0.015em] text-[#213832] sm:text-[1.6rem]"
                          style={{
                            fontFamily: 'var(--font-newsreader), Georgia, serif',
                          }}
                        >
                          {item.title}
                        </h3>

                        <p className="mt-3 text-[0.95rem] leading-[1.66] text-[#5C6460]">
                          {item.description}
                        </p>
                      </div>

                      <div className="mt-7 flex flex-wrap items-center justify-between gap-2 border-t border-[#E4DEC9] pt-4">
                        <span className="text-[0.82rem] text-[#4F5753]">
                          {item.detail}
                        </span>
                        <span
                          className="whitespace-nowrap text-[0.62rem] uppercase tracking-[0.15em] text-[#7E5520]"
                          style={{ fontFamily: 'var(--font-mono), monospace' }}
                        >
                          {item.tag}
                        </span>
                      </div>
                    </motion.article>
                  );
                })}
              </div>

              <div className="mt-6 flex flex-col gap-3 border-b border-[#D8D1C3] pb-6 text-sm text-[#5C6460] sm:flex-row sm:items-center sm:justify-between">
                <p>
                  Enfoque de consulta: escucha atenta al tutor, manejo de bajo
                  estrés y claridad en cada indicación.
                </p>
                <button
                  type="button"
                  onClick={() => handleNavClick('#triaje')}
                  className="inline-flex cursor-pointer items-center gap-1.5 self-start font-medium text-[#213832] underline decoration-[#B07D3E] underline-offset-4 transition-colors hover:text-[#7E5520] sm:self-auto"
                >
                  <span>¿Notas una molestia hoy? Revisa el triaje</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </section>

          {/* Interactive Ocular Urgency Triage */}
          <section
            id="triaje"
            className="scroll-mt-24 border-t border-[#D8D1C3] bg-[#ECE8DF] px-5 py-16 sm:px-8 md:py-24"
          >
            <div className="mx-auto max-w-6xl">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.5, ease: EASE_SERENE }}
                className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between"
              >
                <div className="max-w-2xl">
                  <p
                    className="text-[0.7rem] uppercase tracking-[0.18em] text-[#7E5520]"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    02 / Triaje ocular orientativo
                  </p>
                  <h2
                    className="mt-3 text-[1.95rem] leading-[1.14] font-normal tracking-[-0.02em] text-[#213832] sm:text-[2.45rem]"
                    style={{ fontFamily: 'var(--font-newsreader), Georgia, serif' }}
                  >
                    Orienta la prioridad antes de tu visita
                  </h2>
                </div>
                <p className="max-w-md border-l-2 border-[#B07D3E] pl-4 text-[0.875rem] leading-[1.58] text-[#4F5753]">
                  Esta guía ayuda a ordenar la información y preparar un mensaje
                  claro. No reemplaza la evaluación clínica presencial.
                </p>
              </motion.div>

              <div className="mt-10 grid grid-cols-1 gap-6 lg:mt-12 lg:grid-cols-12 lg:gap-8">
                {/* Left selection ledger */}
                <div className="border border-[#CFC7B7] bg-[#FAF8F3] p-5 sm:p-8 lg:col-span-7">
                  {/* Step 1: Species */}
                  <fieldset>
                    <legend className="flex w-full items-baseline justify-between gap-3 border-b border-[#E4DEC9] pb-3">
                      <span
                        className="text-[1.2rem] font-normal text-[#213832]"
                        style={{
                          fontFamily: 'var(--font-newsreader), Georgia, serif',
                        }}
                      >
                        Especie del paciente
                      </span>
                      <span
                        className="text-[0.625rem] uppercase tracking-[0.16em] text-[#5C6460]"
                        style={{ fontFamily: 'var(--font-mono), monospace' }}
                      >
                        Paso 01 / 03
                      </span>
                    </legend>

                    <div className="mt-4 grid grid-cols-2 gap-3">
                      {SPECIES_OPTIONS.map((option) => {
                        const Icon = option.icon;
                        const active = species === option.id;
                        return (
                          <button
                            key={option.id}
                            type="button"
                            aria-pressed={active}
                            onClick={() => setSpecies(option.id)}
                            className={`flex min-h-[52px] cursor-pointer items-center justify-center gap-2.5 border px-4 py-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#213832] ${
                              active
                                ? 'border-[#213832] bg-[#213832] text-[#F5F2EB]'
                                : 'border-[#D5CEC0] bg-[#F5F2EB]/60 text-[#213832] hover:border-[#213832]/50 hover:bg-[#F5F2EB]'
                            }`}
                          >
                            <Icon
                              className={`h-[18px] w-[18px] stroke-[1.6] ${
                                active ? 'text-[#E3C18D]' : 'text-[#5C6460]'
                              }`}
                              aria-hidden="true"
                            />
                            <span>{option.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>

                  {/* Step 2: Sign */}
                  <fieldset className="mt-8">
                    <legend className="flex w-full items-baseline justify-between gap-3 border-b border-[#E4DEC9] pb-3">
                      <span
                        className="text-[1.2rem] font-normal text-[#213832]"
                        style={{
                          fontFamily: 'var(--font-newsreader), Georgia, serif',
                        }}
                      >
                        Signo principal observado
                      </span>
                      <span
                        className="text-[0.625rem] uppercase tracking-[0.16em] text-[#5C6460]"
                        style={{ fontFamily: 'var(--font-mono), monospace' }}
                      >
                        Paso 02 / 03
                      </span>
                    </legend>

                    <div className="mt-4 space-y-2.5">
                      {SIGN_OPTIONS.map((option) => {
                        const Icon = option.icon;
                        const active = sign === option.id;
                        return (
                          <button
                            key={option.id}
                            type="button"
                            aria-pressed={active}
                            onClick={() => setSign(option.id)}
                            className={`flex min-h-[60px] w-full cursor-pointer items-start gap-3.5 border px-4 py-3.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#213832] ${
                              active
                                ? 'border-[#213832] bg-[#F0ECE2]'
                                : 'border-[#DDD6C8] bg-[#FFFFFF]/60 hover:border-[#B07D3E]/60 hover:bg-[#F5F2EB]'
                            }`}
                          >
                            <span
                              className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center border ${
                                active
                                  ? 'border-[#213832] bg-[#213832] text-[#F5F2EB]'
                                  : 'border-[#D5CEC0] bg-[#FAF8F3] text-[#4F5753]'
                              }`}
                              aria-hidden="true"
                            >
                              <Icon className="h-4 w-4 stroke-[1.6]" />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block text-[0.95rem] font-medium leading-snug text-[#213832]">
                                {option.label}
                              </span>
                              <span className="mt-0.5 block text-[0.82rem] leading-snug text-[#5C6460]">
                                {option.hint}
                              </span>
                            </span>
                            <span
                              className={`mt-2 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                                active
                                  ? 'border-[#213832] bg-[#213832]'
                                  : 'border-[#B9B2A3]'
                              }`}
                              aria-hidden="true"
                            >
                              {active && (
                                <span className="h-1.5 w-1.5 rounded-full bg-[#F5F2EB]" />
                              )}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>

                  {/* Step 3: Onset */}
                  <fieldset className="mt-8">
                    <legend className="flex w-full items-baseline justify-between gap-3 border-b border-[#E4DEC9] pb-3">
                      <span
                        className="text-[1.2rem] font-normal text-[#213832]"
                        style={{
                          fontFamily: 'var(--font-newsreader), Georgia, serif',
                        }}
                      >
                        Tiempo de evolución
                      </span>
                      <span
                        className="text-[0.625rem] uppercase tracking-[0.16em] text-[#5C6460]"
                        style={{ fontFamily: 'var(--font-mono), monospace' }}
                      >
                        Paso 03 / 03
                      </span>
                    </legend>

                    <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                      {ONSET_OPTIONS.map((option) => {
                        const active = onset === option.id;
                        return (
                          <button
                            key={option.id}
                            type="button"
                            aria-pressed={active}
                            onClick={() => setOnset(option.id)}
                            className={`flex min-h-[46px] cursor-pointer items-center justify-center border px-3 py-2.5 text-center text-[0.85rem] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#213832] ${
                              active
                                ? 'border-[#213832] bg-[#213832] text-[#F5F2EB]'
                                : 'border-[#D5CEC0] bg-[#F5F2EB]/60 text-[#213832] hover:border-[#213832]/50 hover:bg-[#F5F2EB]'
                            }`}
                          >
                            {option.shortLabel}
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>

                  {/* Optional pet name to personalize copyable message */}
                  <div className="mt-8 border-t border-[#E4DEC9] pt-6">
                    <label
                      htmlFor="ophthalmo-pet-name"
                      className="block text-[0.7rem] uppercase tracking-[0.14em] text-[#5C6460]"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      Nombre de tu mascota (opcional)
                    </label>
                    <input
                      id="ophthalmo-pet-name"
                      type="text"
                      value={petName}
                      onChange={(event) => setPetName(event.target.value)}
                      placeholder="Ej. Milo o Luna"
                      maxLength={40}
                      className="mt-2 min-h-[44px] w-full border border-[#CFC7B7] bg-[#FFFFFF]/80 px-3.5 py-2.5 text-sm text-[#213832] placeholder:text-[#7B817D] focus:border-[#213832] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Right guidance sheet */}
                <div className="lg:sticky lg:top-24 lg:col-span-5 lg:self-start">
                  <div
                    aria-live="polite"
                    className={`overflow-hidden border ${tierMeta.panelClass}`}
                  >
                    <div className={`h-1 w-full ${tierMeta.barClass}`} />

                    <AnimatePresence mode="wait">
                      <motion.div
                        key={`${species}-${sign}-${onset}`}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.2, ease: EASE_SERENE }}
                        className="p-5 sm:p-7"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span
                            className={`inline-flex items-center gap-2 border px-2.5 py-1 text-[0.68rem] font-medium tracking-[0.06em] ${tierMeta.badgeClass}`}
                          >
                            <span
                              className={`h-1.5 w-1.5 shrink-0 rounded-full ${tierMeta.dotClass}`}
                              aria-hidden="true"
                            />
                            <span>{tierMeta.badge}</span>
                          </span>
                          <span
                            className="text-[0.68rem] tracking-[0.1em] text-[#4F5753]"
                            style={{ fontFamily: 'var(--font-mono), monospace' }}
                          >
                            REF · {referenceCode}
                          </span>
                        </div>

                        <h3
                          className="mt-4 text-[1.45rem] leading-[1.22] font-normal tracking-[-0.015em] text-[#213832]"
                          style={{
                            fontFamily: 'var(--font-newsreader), Georgia, serif',
                          }}
                        >
                          {tierMeta.headline}
                        </h3>

                        <p className="mt-3 text-[0.9rem] leading-[1.62] text-[#3F4A46]">
                          {guidance.explanation}
                        </p>

                        <p className="mt-3 border-l border-[#213832]/30 pl-3 text-[0.82rem] leading-[1.55] text-[#4F5753]">
                          {speciesOption.note} {guidance.watchNote}
                        </p>

                        {/* Preparation checklist */}
                        <div className="mt-6 border-t border-[#213832]/12 pt-5">
                          <div className="flex items-baseline justify-between gap-2">
                            <p
                              className="text-[0.66rem] uppercase tracking-[0.15em] text-[#4F5753]"
                              style={{ fontFamily: 'var(--font-mono), monospace' }}
                            >
                              Preparación antes de acudir
                            </p>
                            <span
                              className="text-[0.625rem] text-[#5C6460]"
                              style={{ fontFamily: 'var(--font-mono), monospace' }}
                            >
                              Marca al revisar
                            </span>
                          </div>

                          <ul className="mt-3 space-y-2">
                            {checklist.map((item) => {
                              const checked = Boolean(checkedIds[item.id]);
                              return (
                                <li key={item.id}>
                                  <button
                                    type="button"
                                    aria-pressed={checked}
                                    onClick={() => handleToggleCheck(item.id)}
                                    className="flex w-full cursor-pointer items-start gap-2.5 py-1 text-left transition-opacity hover:opacity-90"
                                  >
                                    {checked ? (
                                      <CheckSquare
                                        className={`mt-0.5 h-4 w-4 shrink-0 ${tierMeta.iconColorClass}`}
                                        aria-hidden="true"
                                      />
                                    ) : (
                                      <Square
                                        className="mt-0.5 h-4 w-4 shrink-0 text-[#5C6460]"
                                        aria-hidden="true"
                                      />
                                    )}
                                    <span
                                      className={`text-[0.84rem] leading-[1.5] ${
                                        checked
                                          ? 'text-[#5C6460] line-through decoration-[#5C6460]/50'
                                          : 'text-[#213832]'
                                      }`}
                                    >
                                      {item.text}
                                    </span>
                                  </button>
                                </li>
                              );
                            })}
                          </ul>
                        </div>

                        {/* Copyable ready message */}
                        <div className="mt-6 border-t border-[#213832]/12 pt-5">
                          <div className="flex items-center justify-between gap-2">
                            <p
                              className="text-[0.66rem] uppercase tracking-[0.15em] text-[#4F5753]"
                              style={{ fontFamily: 'var(--font-mono), monospace' }}
                            >
                              Mensaje listo para enviar
                            </p>
                            <span
                              className="text-[0.66rem] text-[#5C6460]"
                              style={{ fontFamily: 'var(--font-mono), monospace' }}
                            >
                              {referenceCode}
                            </span>
                          </div>

                          <div className="mt-2.5 border border-[#213832]/15 bg-[#FAF8F3] p-3.5 text-[0.81rem] leading-[1.58] whitespace-pre-line text-[#2B3B36]">
                            {readyMessage}
                          </div>

                          <div className="mt-3.5 flex flex-col gap-2.5">
                            <button
                              type="button"
                              onClick={() => handleCopy(readyMessage, 'message')}
                              className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 bg-[#213832] px-4 py-3 text-sm font-medium text-[#F5F2EB] transition-colors hover:bg-[#172824] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#213832]"
                            >
                              {copiedKey === 'message' ? (
                                <>
                                  <Check className="h-4 w-4 text-[#E3C18D]" aria-hidden="true" />
                                  <span>Mensaje copiado</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="h-4 w-4" aria-hidden="true" />
                                  <span>Copiar mensaje listo</span>
                                </>
                              )}
                            </button>

                            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                              <a
                                href={CONTACT.phoneHref}
                                className="inline-flex min-h-[42px] items-center justify-center gap-1.5 border border-[#213832]/25 bg-[#FAF8F3] px-3 py-2 text-xs font-medium text-[#213832] transition-colors hover:border-[#213832]"
                              >
                                <Phone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                <span className="truncate">{CONTACT.phoneDisplay}</span>
                              </a>
                              <a
                                href={mailtoHref}
                                className="inline-flex min-h-[42px] items-center justify-center gap-1.5 border border-[#213832]/25 bg-[#FAF8F3] px-3 py-2 text-xs font-medium text-[#213832] transition-colors hover:border-[#213832]"
                              >
                                <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                <span>Enviar correo</span>
                              </a>
                            </div>

                            <p className="text-center text-[0.75rem] leading-[1.5] text-[#5C6460]">
                              Para enviarlo a{' '}
                              <span className="font-medium text-[#213832]">
                                {CONTACT.phoneDisplay}
                              </span>{' '}
                              o{' '}
                              <span className="break-words font-medium text-[#213832]">
                                {CONTACT.primaryEmail}
                              </span>
                              .
                            </p>
                          </div>
                        </div>
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </main>

        {/* Location & contact strip + footer */}
        <footer
          id="citas"
          className="scroll-mt-24 bg-[#213832] px-5 pt-16 pb-24 text-[#F5F2EB] sm:px-8 md:pt-24 md:pb-24"
        >
          <div className="mx-auto max-w-6xl">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.5, ease: EASE_SERENE }}
              className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between"
            >
              <div className="max-w-2xl">
                <div className="flex items-center gap-3">
                  <span
                    className="h-px w-8 shrink-0 bg-[#D3A163]"
                    aria-hidden="true"
                  />
                  <span
                    className="text-[0.7rem] uppercase tracking-[0.18em] text-[#E3C18D]"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    03 / Sede y contacto
                  </span>
                </div>
                <h2
                  className="mt-4 text-[1.95rem] leading-[1.14] font-normal tracking-[-0.02em] text-[#F5F2EB] sm:text-[2.5rem]"
                  style={{ fontFamily: 'var(--font-newsreader), Georgia, serif' }}
                >
                  Coordina la evaluación en Magdalena del Mar
                </h2>
              </div>

              <p className="max-w-sm text-[0.92rem] leading-[1.62] text-[#D4CEC2]">
                Escríbenos o llámanos para agendar una consulta oftalmológica
                veterinaria para tu perro o gato.
              </p>
            </motion.div>

            {/* Hairline 3-column contact strip */}
            <div className="mt-10 grid grid-cols-1 gap-px border border-[#F5F2EB]/20 bg-[#F5F2EB]/20 md:mt-12 md:grid-cols-3">
              <div className="flex flex-col justify-between bg-[#213832] p-6 sm:p-8">
                <div>
                  <div className="flex items-center gap-2.5 text-[#E3C18D]">
                    <MapPin className="h-4 w-4 shrink-0 stroke-[1.6]" aria-hidden="true" />
                    <span
                      className="text-[0.68rem] uppercase tracking-[0.16em]"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      Dirección
                    </span>
                  </div>
                  <p
                    className="mt-4 text-[1.3rem] leading-[1.3] font-normal text-[#F5F2EB]"
                    style={{ fontFamily: 'var(--font-newsreader), Georgia, serif' }}
                  >
                    {CONTACT.addressLine}
                  </p>
                  <p className="mt-1 text-sm text-[#D4CEC2]">
                    {CONTACT.districtLine}
                  </p>
                </div>
                <p className="mt-6 text-[0.78rem] text-[#C4BEB2]">
                  Atención especializada en oftalmología veterinaria.
                </p>
              </div>

              <div className="flex flex-col justify-between bg-[#213832] p-6 sm:p-8">
                <div>
                  <div className="flex items-center gap-2.5 text-[#E3C18D]">
                    <Phone className="h-4 w-4 shrink-0 stroke-[1.6]" aria-hidden="true" />
                    <span
                      className="text-[0.68rem] uppercase tracking-[0.16em]"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      Teléfono
                    </span>
                  </div>
                  <a
                    href={CONTACT.phoneHref}
                    className="mt-4 inline-block text-[1.35rem] leading-[1.3] font-normal tracking-[-0.01em] text-[#F5F2EB] underline decoration-[#D3A163]/60 underline-offset-4 transition-colors hover:text-[#E3C18D]"
                    style={{ fontFamily: 'var(--font-newsreader), Georgia, serif' }}
                  >
                    {CONTACT.phoneDisplay}
                  </a>
                  <p className="mt-1.5 text-sm text-[#D4CEC2]">
                    Llamadas y coordinación de citas.
                  </p>
                </div>
                <div className="mt-6">
                  <button
                    type="button"
                    onClick={() => handleCopy(CONTACT.phoneDisplay, 'phone')}
                    className="inline-flex min-h-[38px] cursor-pointer items-center gap-2 border border-[#F5F2EB]/25 px-3 py-1.5 text-xs font-medium text-[#F5F2EB] transition-colors hover:border-[#E3C18D] hover:text-[#E3C18D]"
                  >
                    {copiedKey === 'phone' ? (
                      <>
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Número copiado</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Copiar número</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="flex flex-col justify-between bg-[#213832] p-6 sm:p-8">
                <div>
                  <div className="flex items-center gap-2.5 text-[#E3C18D]">
                    <Mail className="h-4 w-4 shrink-0 stroke-[1.6]" aria-hidden="true" />
                    <span
                      className="text-[0.68rem] uppercase tracking-[0.16em]"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      Correo electrónico
                    </span>
                  </div>
                  <a
                    href={`mailto:${CONTACT.primaryEmail}`}
                    className="mt-4 block break-words text-[0.98rem] font-medium text-[#F5F2EB] underline decoration-[#D3A163]/60 underline-offset-4 transition-colors hover:text-[#E3C18D]"
                  >
                    {CONTACT.primaryEmail}
                  </a>
                  <a
                    href={`mailto:${CONTACT.secondaryEmail}`}
                    className="mt-2 block break-words text-[0.86rem] text-[#D4CEC2] transition-colors hover:text-[#F5F2EB]"
                  >
                    {CONTACT.secondaryEmail}
                  </a>
                </div>
                <div className="mt-6">
                  <button
                    type="button"
                    onClick={() => handleCopy(CONTACT.primaryEmail, 'email')}
                    className="inline-flex min-h-[38px] cursor-pointer items-center gap-2 border border-[#F5F2EB]/25 px-3 py-1.5 text-xs font-medium text-[#F5F2EB] transition-colors hover:border-[#E3C18D] hover:text-[#E3C18D]"
                  >
                    {copiedKey === 'email' ? (
                      <>
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Correo copiado</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Copiar correo</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Secondary site reference + discreet bottom bar */}
            <div className="mt-10 flex flex-col gap-3 border-t border-[#F5F2EB]/15 pt-7 text-[0.82rem] text-[#D4CEC2] sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2.5">
                <span
                  className="text-[1rem] text-[#F5F2EB]"
                  style={{ fontFamily: 'var(--font-newsreader), Georgia, serif' }}
                >
                  {CONTACT.brand}
                </span>
                <span className="text-[#F5F2EB]/35" aria-hidden="true">
                  ·
                </span>
                <span>{CONTACT.districtLine}</span>
              </div>

              <a
                href={CONTACT.siteHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 self-start text-[#D4CEC2] transition-colors hover:text-[#F5F2EB] sm:self-auto"
              >
                <span>Sitio actual: {CONTACT.siteDisplay}</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>

            <p className="mt-6 border-t border-[#F5F2EB]/10 pt-5 text-[0.76rem] leading-[1.6] text-[#C4BEB2]">
              Muestra web inicial preparada para Ophthalmo Pet (Magdalena del
              Mar) · ¿Deseas la versión completa con mayor diseño, animaciones e
              impacto? Escribe a{' '}
              <a
                href={`mailto:${CONTACT.authorEmail}`}
                className="break-words text-[#E3C18D] underline decoration-[#E3C18D]/45 underline-offset-2 transition-colors hover:text-[#F5F2EB]"
              >
                {CONTACT.authorEmail}
              </a>
            </p>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}
