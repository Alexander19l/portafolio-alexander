'use client';

import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowDownRight,
  ArrowRight,
  Ban,
  Check,
  CheckCircle2,
  ChevronDown,
  ClipboardCheck,
  Clock,
  Copy,
  Droplets,
  Eye,
  EyeOff,
  FileText,
  MapPin,
  Menu,
  PhoneCall,
  ScanEye,
  ShieldAlert,
  Sparkles,
  Stethoscope,
  X,
} from 'lucide-react';

type SpeciesId = 'perro' | 'gato' | 'exotico';
type PriorityTier = 'urgencia' | 'prioritaria' | 'programada';
type SymptomId =
  | 'parpadeo'
  | 'enrojecimiento'
  | 'nube'
  | 'secrecion'
  | 'golpe'
  | 'perdida_visual';
type ModalityId = 'programada' | 'derivacion' | 'prioridad';
type ProcedureId =
  | 'lampara'
  | 'cornea'
  | 'cataratas'
  | 'parpados'
  | 'glaucoma';

interface SpeciesOption {
  id: SpeciesId;
  label: string;
  handlingTip: string;
}

interface SymptomItem {
  id: SymptomId;
  code: string;
  label: string;
  shortHint: string;
  priority: PriorityTier;
  windowLabel: string;
  clinicalSummary: string;
  speciesNote: Record<SpeciesId, string>;
  doList: readonly string[];
  avoidList: readonly string[];
  suggestedModality: ModalityId;
  prefillNote: string;
}

interface ProcedureModule {
  id: ProcedureId;
  code: string;
  title: string;
  summary: string;
  purpose: string;
  duration: string;
  anesthesia: string;
  recovery: string;
  indications: readonly string[];
}

interface ModalityOption {
  id: ModalityId;
  label: string;
  description: string;
  accent: 'petrol' | 'amber' | 'sage';
}

interface FormErrors {
  petName?: string;
  guardianName?: string;
  phone?: string;
  symptomSummary?: string;
}

interface SubmittedAppointment {
  reference: string;
  species: SpeciesId;
  petName: string;
  guardianName: string;
  phone: string;
  modality: ModalityId;
  referringVet: string;
  symptomSummary: string;
  priorityContext: PriorityTier | null;
}

const SPECIES_OPTIONS: readonly SpeciesOption[] = [
  {
    id: 'perro',
    label: 'Perro',
    handlingTip: 'Usa un collar isabelino rígido si intenta rascarse o frotarse el rostro contra los muebles.',
  },
  {
    id: 'gato',
    label: 'Gato',
    handlingTip: 'Trasládalo en una transportadora rígida cubierta con una manta para reducir el estrés y la luz directa.',
  },
  {
    id: 'exotico',
    label: 'Exótico',
    handlingTip: 'Mantén un ambiente silencioso, temperatura estable y una transportadora ventilada sin heno suelto cerca del ojo.',
  },
];

const PRIORITY_STYLES: Record<
  PriorityTier,
  {
    badgeLabel: string;
    containerClass: string;
    badgeClass: string;
    dotClass: string;
    accentBarClass: string;
  }
> = {
  urgencia: {
    badgeLabel: 'URGENCIA INMEDIATA — Hoy',
    containerClass: 'border-[#B85D19] bg-[#FDF6F0]',
    badgeClass: 'border-[#B85D19]/40 bg-[#F7E5D5] text-[#843D09]',
    dotClass: 'bg-[#B85D19]',
    accentBarClass: 'bg-[#B85D19]',
  },
  prioritaria: {
    badgeLabel: 'ATENCIÓN PRIORITARIA — 24–48h',
    containerClass: 'border-[#154C5E] bg-[#F1F6F6]',
    badgeClass: 'border-[#154C5E]/30 bg-[#E1ECEE] text-[#113D4B]',
    dotClass: 'bg-[#154C5E]',
    accentBarClass: 'bg-[#154C5E]',
  },
  programada: {
    badgeLabel: 'CONSULTA PROGRAMADA',
    containerClass: 'border-[#4D6E73] bg-[#F5F8F7]',
    badgeClass: 'border-[#4D6E73]/30 bg-[#E4ECEB] text-[#28474D]',
    dotClass: 'bg-[#4D6E73]',
    accentBarClass: 'bg-[#4D6E73]',
  },
};

const SYMPTOMS: readonly SymptomItem[] = [
  {
    id: 'parpadeo',
    code: 'SX-01',
    label: 'Ojo cerrado o parpadeo constante',
    shortHint: 'Signo frecuente de dolor o molestia corneal',
    priority: 'urgencia',
    windowLabel: 'Evaluación el mismo día',
    clinicalSummary:
      'Mantener el ojo entrecerrado (blefarospasmo) suele indicar dolor superficial, cuerpo extraño bajo el párpado o una posible úlcera corneal que puede profundizarse con rapidez.',
    speciesNote: {
      perro:
        'Razas braquicéfalas o con pliegues faciales tienen mayor riesgo de progresión corneal rápida.',
      gato:
        'Puede asociarse a lesión superficial o reactivación viral; evita forzar la apertura si se resiste.',
      exotico:
        'En conejos y roedores es frecuente encontrar restos de heno o polvo; el dolor también puede afectar el apetito.',
    },
    doList: [
      'Coloca un collar isabelino si dispones de uno para evitar el rascado.',
      'Mantén a tu mascota en un ambiente de luz tenue hasta la revisión.',
      'Anota desde qué hora inició el parpadeo y si hubo paseo o juego previo.',
    ],
    avoidList: [
      'No apliques gotas humanas ni colirios con corticoides guardados en casa.',
      'No separes los párpados a la fuerza si percibes dolor agudo.',
      'No laves el ojo con manzanilla, té ni algodón seco.',
    ],
    suggestedModality: 'prioridad',
    prefillNote: 'Ojo cerrado o parpadeo constante observado hoy. Requiere descarte de lesión corneal.',
  },
  {
    id: 'enrojecimiento',
    code: 'SX-02',
    label: 'Enrojecimiento repentino',
    shortHint: 'Vasos marcados en la parte blanca del ojo',
    priority: 'prioritaria',
    windowLabel: 'Atención en 24–48 horas',
    clinicalSummary:
      'La hiperemia ocular puede responder a irritación superficial, conjuntivitis, inflamación interna (uveítis) o variaciones de presión ocular. Si aparece dolor o pupila desigual, adelanta la consulta para hoy.',
    speciesNote: {
      perro:
        'Observa si ambos ojos están igual de rojos o si solo uno presenta inflamación y sensibilidad a la luz.',
      gato:
        'En felinos, el enrojecimiento persistente amerita descartar inflamación intraocular y causas sistémicas.',
      exotico:
        'Vigila también la respiración y la hidratación; las irritaciones por sustrato son habituales.',
    },
    doList: [
      'Toma una fotografía sin flash a buena luz para documentar la evolución.',
      'Revisa si existen signos acompañantes como opacidad o secreción espesa.',
      'Lleva el envase de cualquier medicación ocular usada en las últimas semanas.',
    ],
    avoidList: [
      'No uses gotas vasoconstrictoras de farmacia (“para quitar lo rojo”).',
      'No expongas a tu mascota al viento directo ni a aerosoles ambientales.',
      'No retrases la evaluación si empieza a cerrar el ojo o se muestra decaída.',
    ],
    suggestedModality: 'prioridad',
    prefillNote: 'Enrojecimiento ocular repentino. Solicito evaluación prioritaria para descartar inflamación interna.',
  },
  {
    id: 'nube',
    code: 'SX-03',
    label: 'Nube blanca o azulada',
    shortHint: 'Pérdida de transparencia en la córnea o pupila',
    priority: 'prioritaria',
    windowLabel: 'Atención en 24–48 horas',
    clinicalSummary:
      'Una veladura puede originarse por edema corneal, depósito superficial, catarata o esclerosis propia de la edad. Si surgió bruscamente en horas y hay enrojecimiento o dolor, consúltalo el mismo día.',
    speciesNote: {
      perro:
        'En pacientes adultos o diabéticos permite evaluar maduración de catarata y salud de la retina.',
      gato:
        'Las opacidades corneales focales en gatos requieren revisión cuidadosa con lámpara de hendidura.',
      exotico:
        'El cristalino de conejos y pequeños mamíferos presenta cambios sutiles que necesitan aumento óptico.',
    },
    doList: [
      'Registra si la nube apareció de forma gradual (semanas) o súbita (horas).',
      'Observa si la mascota esquiva obstáculos con normalidad con poca luz.',
      'Solicita medición de presión intraocular como parte de la evaluación.',
    ],
    avoidList: [
      'No asumas que “es solo la edad” sin una biomicroscopía presencial.',
      'No apliques colirios antibióticos por cuenta propia.',
      'No ilumines el ojo repetidamente con linternas ni con el flash del teléfono.',
    ],
    suggestedModality: 'prioridad',
    prefillNote: 'Se observa opacidad o nube blanca/azulada en el ojo. Solicito evaluación con lámpara de hendidura.',
  },
  {
    id: 'secrecion',
    code: 'SX-04',
    label: 'Secreción espesa',
    shortHint: 'Mucosidad amarilla, verdosa o abundante',
    priority: 'programada',
    windowLabel: 'Consulta programada en los próximos días',
    clinicalSummary:
      'La secreción densa suele reflejar déficit de película lagrimal (ojo seco), infección superficial o alteraciones palpebrales. Si se acompaña de ojo cerrado, hinchazón o decaimiento, pasa a prioridad inmediata.',
    speciesNote: {
      perro:
        'Conviene evaluar producción lagrimal (test de Schirmer) para descartar queratoconjuntivitis seca.',
      gato:
        'Frecuentemente vinculada a infecciones de vías respiratorias altas o inflamación conjuntival.',
      exotico:
        'En conejos y cobayos puede relacionarse con obstrucción del conducto nasolagrimal o raíces dentales.',
    },
    doList: [
      'Limpia suavemente solo el borde externo con gasa estéril humedecida en suero fisiológico.',
      'Evita retirar toda la secreción justo antes de entrar a consulta para que podamos valorarla.',
      'Indica si notas olor fuerte, costras matutinas o estornudos.',
    ],
    avoidList: [
      'No reutilices pomadas oftálmicas vencidas o recetadas para otra mascota.',
      'No limpies directamente sobre la superficie del globo ocular.',
      'No emplees algodones que desprendan fibras ni remedios caseros.',
    ],
    suggestedModality: 'programada',
    prefillNote: 'Secreción ocular espesa recurrente. Solicito consulta programada para evaluación lagrimal y corneal.',
  },
  {
    id: 'golpe',
    code: 'SX-05',
    label: 'Golpe o rasguño ocular',
    shortHint: 'Trauma por juego, arañazo o rama',
    priority: 'urgencia',
    windowLabel: 'Evaluación el mismo día',
    clinicalSummary:
      'Incluso un rasguño pequeño puede ocultar una perforación corneal, sangrado interno o luxación del cristalino. El tiempo de atención influye directamente en la preservación visual.',
    speciesNote: {
      perro:
        'Tras juegos bruscos o salidas a parques con maleza, inspecciona solo visualmente sin tocar la zona.',
      gato:
        'Los arañazos entre felinos suelen ser más profundos de lo que aparentan y requieren tinción diagnóstica.',
      exotico:
        'Los ojos prominentes de especies exóticas son especialmente vulnerables a traumatismos y desecación.',
    },
    doList: [
      'Mantén al paciente tranquilo y en reposo dentro de una transportadora o con correa corta.',
      'Protege el ojo de cualquier roce con un collar isabelino si está disponible.',
      'Acude hoy para revisión con tinción de fluoresceína y lámpara de hendidura.',
    ],
    avoidList: [
      'No intentes retirar espinas, pelos o fragmentos incrustados en casa.',
      'No presiones el párpado ni apliques compresas firmes sobre el ojo.',
      'No administres analgésicos humanos ni gotas sin indicación médica.',
    ],
    suggestedModality: 'prioridad',
    prefillNote: 'Traumatismo o rasguño ocular reciente. Requiere evaluación urgente hoy.',
  },
  {
    id: 'perdida_visual',
    code: 'SX-06',
    label: 'Choca con muebles / pérdida visual',
    shortHint: 'Desorientación, vacilación o pupilas dilatadas',
    priority: 'urgencia',
    windowLabel: 'Evaluación el mismo día',
    clinicalSummary:
      'Una pérdida visual súbita puede relacionarse con desprendimiento de retina, hipertensión sistémica, glaucoma agudo o alteraciones neurooftálmicas. Una revisión temprana mejora el pronóstico.',
    speciesNote: {
      perro:
        'Fíjate si la desorientación ocurre solo de noche o también en espacios bien iluminados.',
      gato:
        'En gatos mayores la hipertensión arterial puede manifestarse repentinamente mediante ceguera aguda.',
      exotico:
        'Asegura su recinto evitando desniveles o rampas hasta contar con una evaluación completa.',
    },
    doList: [
      'No muevas muebles de lugar y bloquea el acceso a escaleras o balcones.',
      'Acompáñalo con voz serena y mantén agua y alimento en sus puntos habituales.',
      'Trae exámenes de sangre recientes o controles de presión arterial si existen.',
    ],
    avoidList: [
      'No realices pruebas bruscas acercando objetos a la cara para “comprobar si ve”.',
      'No postergues la consulta pensando que se adaptará solo.',
      'No administres gotas dilatadoras ni suplementos no prescritos.',
    ],
    suggestedModality: 'prioridad',
    prefillNote: 'Desorientación o posible pérdida visual súbita. Solicito atención urgente para evaluación de retina y presión.',
  },
];

const PROCEDURE_MODULES: readonly ProcedureModule[] = [
  {
    id: 'lampara',
    code: 'MOD-01',
    title: 'Diagnóstico por lámpara de hendidura',
    summary:
      'Biomicroscopía de alta precisión para examinar cada capa anterior y media del ojo sin molestias.',
    purpose:
      'Permite observar con aumento e iluminación dirigida los párpados, la conjuntiva, la película lagrimal, la córnea, la cámara anterior y el cristalino. Se complementa con tinción de fluoresceína y pruebas de reflejo para alcanzar un diagnóstico certero antes de indicar cualquier tratamiento.',
    duration: '25 – 40 min',
    anesthesia: 'Sin anestesia · Manejo tranquilo de bajo estrés',
    recovery:
      'Inmediata. Tu mascota regresa a casa el mismo día y puede retomar su rutina habitual, salvo que se indique un colirio específico.',
    indications: [
      'Evaluación ocular integral',
      'Detección de cuerpos extraños microscópicos',
      'Seguimiento de opacidad corneal',
    ],
  },
  {
    id: 'cornea',
    code: 'MOD-02',
    title: 'Cirugía de córnea y úlceras',
    summary:
      'Microcirugía reconstructiva con sutura delicada para proteger la transparencia y estructura del ojo.',
    purpose:
      'Aborda úlceras profundas, descemetoceles, perforaciones corneales o secuestros felinos mediante técnicas microquirúrgicas (injertos conjuntivales, transposición corneoescleral o queratectomía). El objetivo es estabilizar el globo ocular, aliviar el dolor y preservar la visión funcional.',
    duration: '45 – 90 min',
    anesthesia: 'Anestesia general inhalatoria monitorizada',
    recovery:
      'Uso continuo de collar isabelino rígido durante 14 a 21 días, reposo moderado en casa y controles seriados en consultorio durante las primeras semanas.',
    indications: [
      'Úlceras profundas o complicadas',
      'Traumatismos penetrantes',
      'Secuestro corneal en gatos',
    ],
  },
  {
    id: 'cataratas',
    code: 'MOD-03',
    title: 'Cataratas y retina',
    summary:
      'Valoración prequirúrgica del cristalino y estudio del fondo de ojo para planificar decisiones seguras.',
    purpose:
      'Distingue entre envejecimiento normal del cristalino y cataratas progresivas, evalúa la integridad de la retina mediante oftalmoscopía y coordina la indicación de estudios complementarios (como ecografía ocular o electrorretinografía) antes de considerar una cirugía de catarata.',
    duration: '35 – 50 min',
    anesthesia: 'Sin anestesia · Dilatación pupilar temporal en algunos casos',
    recovery:
      'Retorno inmediato a casa. Si se utilizaron gotas dilatadoras, la pupila puede permanecer más amplia durante algunas horas; se recomienda evitar el sol intenso ese día.',
    indications: [
      'Opacidad blanca progresiva',
      'Pérdida visual nocturna o súbita',
      'Control en pacientes diabéticos',
    ],
  },
  {
    id: 'parpados',
    code: 'MOD-04',
    title: 'Párpados (entropión / ectropión)',
    summary:
      'Corrección funcional y anatómica de malposiciones palpebrales, pestañas ectópicas y glándula del tercer párpado.',
    purpose:
      'Corrige el roce constante de pelos o pestañas contra la córnea (entropión), el exceso de exposición ocular (ectropión) y pequeñas masas del margen palpebral. Restaura la distribución natural de la lágrima y reduce infecciones o úlceras recurrentes.',
    duration: '40 – 75 min',
    anesthesia: 'Anestesia general o sedación según procedimiento',
    recovery:
      'Inflamación leve esperable durante 48 a 72 horas. El collar isabelino se mantiene hasta el retiro de suturas finas, habitualmente entre los 10 y 14 días.',
    indications: [
      'Lagrimeo crónico por roce de pelos',
      'Prolapso del tercer párpado',
      'Nódulos o quistes en párpados',
    ],
  },
  {
    id: 'glaucoma',
    code: 'MOD-05',
    title: 'Control de glaucoma / tonometría',
    summary:
      'Medición suave de la presión intraocular para detectar elevaciones silenciosas y proteger el nervio óptico.',
    purpose:
      'Mediante tonometría de rebote o aplanación se determina la presión interna del ojo en segundos y sin incomodidad. Permite diagnosticar glaucoma primario o secundario, ajustar tratamientos crónicos con precisión y hacer seguimiento preventivo en razas predispuestas.',
    duration: '20 – 30 min',
    anesthesia: 'Sin anestesia · Procedimiento indoloro de contacto mínimo',
    recovery:
      'Inmediata. Entregamos el registro numérico de presión intraocular para el seguimiento evolutivo o la coordinación con el médico veterinario tratante.',
    indications: [
      'Ojo agrandado, rojo o doloroso',
      'Monitoreo de tratamiento hipotensor',
      'Chequeo preventivo en razas de riesgo',
    ],
  },
];

const MODALITY_OPTIONS: readonly ModalityOption[] = [
  {
    id: 'programada',
    label: 'Evaluación programada',
    description: 'Controles preventivos, secreción leve o seguimiento.',
    accent: 'sage',
  },
  {
    id: 'derivacion',
    label: 'Derivación de veterinario',
    description: 'Informe conjunto para clínicas y médicos referentes.',
    accent: 'petrol',
  },
  {
    id: 'prioridad',
    label: 'Prioridad ocular',
    description: 'Dolor, trauma reciente, parpadeo o cambio visual agudo.',
    accent: 'amber',
  },
];

function buildReferenceCode(
  species: SpeciesId,
  modality: ModalityId,
  petName: string,
  guardianName: string,
): string {
  const speciesPrefix: Record<SpeciesId, string> = {
    perro: 'CN',
    gato: 'FL',
    exotico: 'EX',
  };
  const modalityCode: Record<ModalityId, string> = {
    programada: 'PR',
    derivacion: 'DV',
    prioridad: 'UR',
  };
  const seed = `${petName.trim().toLowerCase()}|${guardianName.trim().toLowerCase()}`;
  let checksum = 17;
  for (let i = 0; i < seed.length; i += 1) {
    checksum = (checksum * 31 + seed.charCodeAt(i)) % 9000;
  }
  const numeric = String(1000 + checksum).padStart(4, '0');
  return `OC-${speciesPrefix[species]}${modalityCode[modality]}-${numeric}`;
}

function getSymptomIcon(id: SymptomId) {
  switch (id) {
    case 'parpadeo':
      return EyeOff;
    case 'enrojecimiento':
      return AlertCircle;
    case 'nube':
      return Eye;
    case 'secrecion':
      return Droplets;
    case 'golpe':
      return ShieldAlert;
    case 'perdida_visual':
      return ScanEye;
  }
}

function buildPreVisitChecklist(
  species: SpeciesId,
  modality: ModalityId,
): readonly string[] {
  const baseItems: string[] = [
    'Lleva los frascos o fotos de cualquier colirio utilizado recientemente.',
    'Evita aplicar gotas nuevas justo antes de la cita salvo indicación médica.',
    'No retires por completo la secreción en los minutos previos al examen.',
  ];

  const speciesOption = SPECIES_OPTIONS.find((item) => item.id === species);
  if (speciesOption) {
    baseItems.push(speciesOption.handlingTip);
  }

  if (modality === 'derivacion') {
    baseItems.push(
      'Trae la hoja de derivación, un hemograma reciente o los tratamientos sistémicos en curso.',
    );
  } else if (modality === 'prioridad') {
    baseItems.push(
      'Mantén a tu mascota en calma y con luz tenue durante el traslado a Miraflores.',
    );
  }

  return baseItems;
}

export function OcuvetOftalmologiaSite() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Triage state
  const [triageSpecies, setTriageSpecies] = useState<SpeciesId>('perro');
  const [selectedSymptomId, setSelectedSymptomId] = useState<SymptomId>('parpadeo');
  const [triageJustTransferred, setTriageJustTransferred] = useState(false);

  // Procedures accordion state
  const [openProcedureId, setOpenProcedureId] = useState<ProcedureId | null>('lampara');

  // Scheduler state
  const [formSpecies, setFormSpecies] = useState<SpeciesId>('perro');
  const [petName, setPetName] = useState('');
  const [guardianName, setGuardianName] = useState('');
  const [phone, setPhone] = useState('');
  const [modality, setModality] = useState<ModalityId>('programada');
  const [referringVet, setReferringVet] = useState('');
  const [symptomSummary, setSymptomSummary] = useState('');
  const [prefillSourceLabel, setPrefillSourceLabel] = useState<string | null>(null);
  const [priorityContext, setPriorityContext] = useState<PriorityTier | null>(null);
  const [formErrors, setFormErrors] = useState<FormErrors>({});
  const [submitted, setSubmitted] = useState<SubmittedAppointment | null>(null);
  const [checkedChecklist, setCheckedChecklist] = useState<Record<number, boolean>>({});
  const [copiedSummary, setCopiedSummary] = useState(false);

  const activeSymptom =
    SYMPTOMS.find((item) => item.id === selectedSymptomId) ?? SYMPTOMS[0];
  const activePriorityStyle = PRIORITY_STYLES[activeSymptom.priority];
  const activeSpeciesLabel =
    SPECIES_OPTIONS.find((item) => item.id === triageSpecies)?.label ?? 'Perro';
  const ActiveSymptomIcon = getSymptomIcon(activeSymptom.id);

  const formSpeciesLabel =
    SPECIES_OPTIONS.find((item) => item.id === (submitted?.species ?? formSpecies))?.label ??
    'Perro';
  const formModalityObj =
    MODALITY_OPTIONS.find((item) => item.id === (submitted?.modality ?? modality)) ??
    MODALITY_OPTIONS[0];
  const checklistItems = buildPreVisitChecklist(
    submitted?.species ?? formSpecies,
    submitted?.modality ?? modality,
  );

  function scrollToSection(sectionId: string) {
    setMobileMenuOpen(false);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function handleSelectSymptom(id: SymptomId) {
    setSelectedSymptomId(id);
    setTriageJustTransferred(false);
  }

  function handlePrefillFromTriage() {
    const speciesLabel =
      SPECIES_OPTIONS.find((item) => item.id === triageSpecies)?.label ?? 'Perro';
    setFormSpecies(triageSpecies);
    setModality(activeSymptom.suggestedModality);
    setPriorityContext(activeSymptom.priority);
    setSymptomSummary(
      `[${activeSymptom.code} · ${activeSymptom.label}] ${activeSymptom.prefillNote}`,
    );
    setPrefillSourceLabel(
      `Triaje ${activeSymptom.code} (${speciesLabel}) — ${PRIORITY_STYLES[activeSymptom.priority].badgeLabel}`,
    );
    setSubmitted(null);
    setFormErrors((prev) => ({ ...prev, symptomSummary: undefined }));
    setTriageJustTransferred(true);
    scrollToSection('agendar');
  }

  function handlePrefillFromProcedure(module: ProcedureModule) {
    setModality(module.id === 'cornea' || module.id === 'glaucoma' ? 'prioridad' : 'programada');
    setPriorityContext(null);
    setSymptomSummary(
      `Consulta sobre ${module.title} (${module.code}). Deseo orientación para una evaluación presencial.`,
    );
    setPrefillSourceLabel(`Módulo clínico ${module.code}: ${module.title}`);
    setSubmitted(null);
    setFormErrors((prev) => ({ ...prev, symptomSummary: undefined }));
    scrollToSection('agendar');
  }

  function handleClearPrefill() {
    setPrefillSourceLabel(null);
    setPriorityContext(null);
    setSymptomSummary('');
  }

  function validateForm(): FormErrors {
    const errors: FormErrors = {};
    if (petName.trim().length < 2) {
      errors.petName = 'Ingresa el nombre de tu mascota.';
    }
    if (guardianName.trim().length < 3) {
      errors.guardianName = 'Ingresa el nombre del tutor responsable.';
    }
    const digitsOnly = phone.replace(/\D/g, '');
    if (digitsOnly.length < 7) {
      errors.phone = 'Ingresa un teléfono o WhatsApp válido (mín. 7 dígitos).';
    }
    if (symptomSummary.trim().length < 8) {
      errors.symptomSummary =
        'Describe brevemente el motivo o usa el triaje ocular para prellenarlo.';
    }
    return errors;
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const errors = validateForm();
    setFormErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }

    const reference = buildReferenceCode(formSpecies, modality, petName, guardianName);
    setSubmitted({
      reference,
      species: formSpecies,
      petName: petName.trim(),
      guardianName: guardianName.trim(),
      phone: phone.trim(),
      modality,
      referringVet: referringVet.trim(),
      symptomSummary: symptomSummary.trim(),
      priorityContext,
    });
    setCheckedChecklist({});
    setCopiedSummary(false);
  }

  function handleToggleChecklist(index: number) {
    setCheckedChecklist((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  }

  async function handleCopySummary() {
    if (!submitted) {
      return;
    }
    const speciesLabel =
      SPECIES_OPTIONS.find((item) => item.id === submitted.species)?.label ?? 'Perro';
    const modalityLabel =
      MODALITY_OPTIONS.find((item) => item.id === submitted.modality)?.label ??
      'Evaluación programada';
    const lines = [
      `Ocuvet Oftalmología — Resumen de solicitud (${submitted.reference})`,
      `Paciente: ${submitted.petName} (${speciesLabel})`,
      `Tutor: ${submitted.guardianName}`,
      `Teléfono: ${submitted.phone}`,
      `Modalidad: ${modalityLabel}`,
      ...(submitted.referringVet ? [`Referencia: ${submitted.referringVet}`] : []),
      `Motivo: ${submitted.symptomSummary}`,
      'Nota: Resumen referencial generado en el portal de demostración.',
    ];
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(lines.join('\n'));
      }
      setCopiedSummary(true);
    } catch {
      setCopiedSummary(false);
    }
  }

  return (
    <div
      className="min-h-screen w-full overflow-x-clip bg-[#F9FAF8] text-[#112A33] antialiased selection:bg-[#154C5E] selection:text-[#F9FAF8]"
      style={{ fontFamily: 'var(--font-jakarta), sans-serif' }}
    >
      {/* 1. Calm Medical Header */}
      <header className="sticky top-0 z-40 border-b border-[#D1DCDA] bg-[#F9FAF8]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 sm:px-6 lg:px-10">
          <a
            href="#inicio"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection('inicio');
            }}
            className="flex min-w-0 shrink-0 items-center gap-3 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#154C5E]"
          >
            {/* Minimal Swiss optical precision emblem */}
            <svg
              aria-hidden="true"
              viewBox="0 0 32 32"
              className="h-8 w-8 shrink-0 text-[#154C5E]"
              fill="none"
            >
              <rect
                x="1.5"
                y="1.5"
                width="29"
                height="29"
                rx="2"
                stroke="currentColor"
                strokeWidth="1.5"
              />
              <circle cx="16" cy="16" r="7.5" stroke="currentColor" strokeWidth="1.5" />
              <circle cx="16" cy="16" r="2.2" fill="currentColor" />
            </svg>
            <div className="min-w-0 leading-none">
              <span
                className="block text-[1.15rem] font-semibold tracking-[-0.025em] text-[#112A33]"
                style={{ fontFamily: 'var(--font-dm-sans), sans-serif' }}
              >
                Ocuvet
              </span>
              <span
                className="mt-0.5 block whitespace-nowrap text-[0.625rem] font-medium uppercase tracking-[0.16em] text-[#3F5A62]"
                style={{ fontFamily: 'var(--font-mono), monospace' }}
              >
                Oftalmología Veterinaria
              </span>
            </div>
          </a>

          <nav aria-label="Navegación principal" className="hidden items-center gap-7 md:flex">
            <a
              href="#triaje"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('triaje');
              }}
              className="whitespace-nowrap text-sm font-medium text-[#2F4B54] transition-colors hover:text-[#154C5E] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#154C5E]"
            >
              Triaje ocular
            </a>
            <a
              href="#procedimientos"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('procedimientos');
              }}
              className="whitespace-nowrap text-sm font-medium text-[#2F4B54] transition-colors hover:text-[#154C5E] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#154C5E]"
            >
              Procedimientos
            </a>
            <a
              href="#agendar"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('agendar');
              }}
              className="whitespace-nowrap text-sm font-medium text-[#2F4B54] transition-colors hover:text-[#154C5E] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#154C5E]"
            >
              Evaluación
            </a>
            <a
              href="#sede"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('sede');
              }}
              className="whitespace-nowrap text-sm font-medium text-[#2F4B54] transition-colors hover:text-[#154C5E] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#154C5E]"
            >
              Sede
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollToSection('triaje')}
              className="hidden whitespace-nowrap border border-[#154C5E] bg-[#154C5E] px-4 py-2 text-xs font-semibold tracking-[0.02em] text-[#FFFFFF] transition-colors hover:bg-[#103A48] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#154C5E] md:inline-flex md:items-center md:gap-1.5"
            >
              <span>Orientación rápida</span>
              <ArrowDownRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            <button
              type="button"
              aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
              aria-expanded={mobileMenuOpen}
              aria-controls="ocuvet-mobile-nav"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="inline-flex h-10 w-10 items-center justify-center border border-[#C6D4D1] bg-[#FFFFFF] text-[#154C5E] transition-colors hover:bg-[#E4ECEB] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#154C5E] md:hidden"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile navigation drawer */}
        {mobileMenuOpen && (
          <nav
            id="ocuvet-mobile-nav"
            aria-label="Menú móvil"
            className="border-t border-[#D1DCDA] bg-[#F9FAF8] px-5 py-5 md:hidden"
          >
            <div className="flex flex-col divide-y divide-[#DCE5E3]">
              <button
                type="button"
                onClick={() => scrollToSection('triaje')}
                className="flex items-center justify-between py-3 text-left text-sm font-medium text-[#112A33]"
              >
                <span>Triaje ocular</span>
                <ArrowRight className="h-4 w-4 text-[#154C5E]" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('procedimientos')}
                className="flex items-center justify-between py-3 text-left text-sm font-medium text-[#112A33]"
              >
                <span>Procedimientos</span>
                <ArrowRight className="h-4 w-4 text-[#154C5E]" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('agendar')}
                className="flex items-center justify-between py-3 text-left text-sm font-medium text-[#112A33]"
              >
                <span>Agendar evaluación</span>
                <ArrowRight className="h-4 w-4 text-[#154C5E]" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('sede')}
                className="flex items-center justify-between py-3 text-left text-sm font-medium text-[#112A33]"
              >
                <span>Sede Miraflores</span>
                <ArrowRight className="h-4 w-4 text-[#154C5E]" aria-hidden="true" />
              </button>
            </div>
            <button
              type="button"
              onClick={() => scrollToSection('triaje')}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 border border-[#154C5E] bg-[#154C5E] px-4 py-3 text-xs font-semibold uppercase tracking-[0.08em] text-[#FFFFFF]"
            >
              <span>Orientación rápida</span>
              <ArrowDownRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </nav>
        )}
      </header>

      <main>
        {/* 2. High-Trust Split Hero */}
        <section id="inicio" className="border-b border-[#D1DCDA] bg-[#F9FAF8]">
          <div className="mx-auto grid max-w-7xl grid-cols-1 items-stretch gap-8 px-5 py-12 sm:px-6 md:py-16 lg:grid-cols-12 lg:gap-12 lg:px-10 lg:py-20">
            <div className="flex min-w-0 flex-col justify-between lg:col-span-6">
              <div>
                <div className="mb-6 flex flex-wrap items-center gap-3">
                  <span
                    className="inline-flex items-center gap-2 border border-[#C6D4D1] bg-[#E4ECEB]/65 px-2.5 py-1 text-[0.6875rem] font-medium uppercase tracking-[0.14em] text-[#154C5E]"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-[#154C5E]" aria-hidden="true" />
                    Miraflores, Lima
                  </span>
                  <span
                    className="text-[0.6875rem] uppercase tracking-[0.12em] text-[#456068]"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    Microcirugía &amp; diagnóstico ocular
                  </span>
                </div>

                <h1
                  className="text-balance text-[2.25rem] font-semibold leading-[1.08] tracking-[-0.03em] text-[#0E2830] sm:text-[2.95rem] lg:text-[3.35rem]"
                  style={{ fontFamily: 'var(--font-dm-sans), sans-serif' }}
                >
                  Cuidado ocular especializado para quien te acompaña siempre
                </h1>

                <p className="mt-6 max-w-xl text-[1rem] leading-[1.68] text-[#355059] sm:text-[1.0625rem]">
                  Atención hiperespecializada en oftalmología veterinaria, microcirugía
                  corneal, párpados y diagnóstico con lámpara de hendidura. Trabajamos en
                  una sala tranquila, con explicaciones claras para cada tutor y comunicación
                  directa con médicos veterinarios referentes.
                </p>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <button
                    type="button"
                    onClick={() => scrollToSection('triaje')}
                    className="inline-flex items-center justify-center gap-2 border border-[#154C5E] bg-[#154C5E] px-6 py-3.5 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#103A48] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#154C5E]"
                  >
                    <span>Hacer triaje ocular</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToSection('agendar')}
                    className="inline-flex items-center justify-center gap-2 border border-[#154C5E]/40 bg-[#FFFFFF] px-6 py-3.5 text-sm font-semibold text-[#154C5E] transition-colors hover:border-[#154C5E] hover:bg-[#E4ECEB]/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#154C5E]"
                  >
                    <span>Agendar evaluación</span>
                  </button>
                </div>
              </div>

              {/* Clinical specification strip */}
              <dl className="mt-10 grid grid-cols-1 divide-y divide-[#D1DCDA] border-t border-b border-[#D1DCDA] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                <div className="py-4 sm:pr-4">
                  <dt
                    className="text-[0.6875rem] uppercase tracking-[0.12em] text-[#456068]"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    01 · Diagnóstico
                  </dt>
                  <dd className="mt-1 text-sm font-medium text-[#112A33]">
                    Lámpara de hendidura y tonometría
                  </dd>
                </div>
                <div className="py-4 sm:px-4">
                  <dt
                    className="text-[0.6875rem] uppercase tracking-[0.12em] text-[#456068]"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    02 · Pacientes
                  </dt>
                  <dd className="mt-1 text-sm font-medium text-[#112A33]">
                    Perros, gatos y especies exóticas
                  </dd>
                </div>
                <div className="py-4 sm:pl-4">
                  <dt
                    className="text-[0.6875rem] uppercase tracking-[0.12em] text-[#456068]"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    03 · Derivaciones
                  </dt>
                  <dd className="mt-1 text-sm font-medium text-[#112A33]">
                    Coordinación con tu veterinario
                  </dd>
                </div>
              </dl>
            </div>

            {/* Sage-framed portrait */}
            <div className="min-w-0 lg:col-span-6">
              <figure className="flex h-full flex-col border border-[#C7D4D2] bg-[#E4ECEB] p-3 sm:p-4">
                <div className="relative aspect-[16/10] w-full overflow-hidden border border-[#C3D0CD] bg-[#D6E1DF] lg:aspect-[5/4]">
                  <img
                    src="/images/projects/ocuvet-oftalmologia.webp"
                    alt="Golden retriever sereno sentado en la sala de evaluación oftalmológica de Ocuvet frente a una lámpara de hendidura"
                    className="h-full w-full object-cover object-[50%_30%]"
                  />
                </div>
                <figcaption className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#C4D2CF] pt-3">
                  <span
                    className="text-[0.6875rem] uppercase tracking-[0.11em] text-[#284750]"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    Consulta oftalmológica · Sala de bajo estrés
                  </span>
                  <span
                    className="text-[0.6875rem] font-medium uppercase tracking-[0.12em] text-[#154C5E]"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    FIG. 01
                  </span>
                </figcaption>
              </figure>
            </div>
          </div>
        </section>

        {/* 3. Interactive Ocular Symptom Triage Guide */}
        <section
          id="triaje"
          className="scroll-mt-20 border-b border-[#D1DCDA] bg-[#FFFFFF]"
        >
          <div className="mx-auto max-w-7xl px-5 py-16 sm:px-6 lg:px-10 lg:py-24">
            <div className="flex flex-col justify-between gap-6 border-b border-[#D1DCDA] pb-8 lg:flex-row lg:items-end">
              <div className="max-w-2xl">
                <p
                  className="text-[0.6875rem] font-medium uppercase tracking-[0.15em] text-[#154C5E]"
                  style={{ fontFamily: 'var(--font-mono), monospace' }}
                >
                  01 / Triaje ocular inmediato
                </p>
                <h2
                  className="mt-3 text-balance text-[1.95rem] font-semibold leading-[1.12] tracking-[-0.025em] text-[#0E2830] sm:text-[2.45rem]"
                  style={{ fontFamily: 'var(--font-dm-sans), sans-serif' }}
                >
                  ¿Qué estás notando en los ojos de tu mascota?
                </h2>
                <p className="mt-3 text-[0.975rem] leading-[1.65] text-[#355059]">
                  Selecciona la especie y el signo principal para recibir una pauta clínica
                  clara en el acto: nivel de prioridad, primeros cuidados seguros y qué evitar
                  antes de llegar a consulta.
                </p>
              </div>

              <div className="shrink-0">
                <span
                  className="block text-[0.6875rem] uppercase tracking-[0.12em] text-[#456068]"
                  style={{ fontFamily: 'var(--font-mono), monospace' }}
                >
                  Especie del paciente
                </span>
                <div
                  role="group"
                  aria-label="Seleccionar especie para el triaje"
                  className="mt-2 inline-flex w-full border border-[#BFCED0] bg-[#F4F7F6] p-1 sm:w-auto"
                >
                  {SPECIES_OPTIONS.map((option) => {
                    const isActive = triageSpecies === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        aria-pressed={isActive}
                        onClick={() => {
                          setTriageSpecies(option.id);
                          setTriageJustTransferred(false);
                        }}
                        className={`flex-1 whitespace-nowrap px-4 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#154C5E] sm:flex-initial ${
                          isActive
                            ? 'bg-[#154C5E] text-[#FFFFFF]'
                            : 'text-[#2D4952] hover:bg-[#E4ECEB]'
                        }`}
                      >
                        {option.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
              {/* Immediate step-free symptom selector */}
              <div className="min-w-0 lg:col-span-7">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <span
                    className="text-[0.6875rem] uppercase tracking-[0.12em] text-[#456068]"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    Selecciona un signo observado
                  </span>
                  <div
                    className="flex flex-wrap items-center gap-4 text-[0.6875rem] text-[#3E5860]"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-[#B85D19]" aria-hidden="true" />
                      Hoy
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-[#154C5E]" aria-hidden="true" />
                      24–48h
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-[#4D6E73]" aria-hidden="true" />
                      Programada
                    </span>
                  </div>
                </div>

                <div
                  role="group"
                  aria-label="Síntomas oculares frecuentes"
                  className="grid grid-cols-1 gap-3 sm:grid-cols-2"
                >
                  {SYMPTOMS.map((symptom) => {
                    const Icon = getSymptomIcon(symptom.id);
                    const isSelected = selectedSymptomId === symptom.id;
                    const tier = PRIORITY_STYLES[symptom.priority];
                    const selectedBorder =
                      symptom.priority === 'urgencia'
                        ? 'border-[#B85D19] bg-[#FDF6F0]'
                        : 'border-[#154C5E] bg-[#EEF4F4]';

                    return (
                      <button
                        key={symptom.id}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => handleSelectSymptom(symptom.id)}
                        className={`group flex min-w-0 flex-col justify-between border p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#154C5E] ${
                          isSelected
                            ? selectedBorder
                            : 'border-[#CFDAD8] bg-[#F9FAF8] hover:border-[#154C5E]/55 hover:bg-[#F3F7F6]'
                        }`}
                      >
                        <div className="flex w-full items-start justify-between gap-3">
                          <div
                            className={`flex h-9 w-9 shrink-0 items-center justify-center border ${
                              isSelected
                                ? symptom.priority === 'urgencia'
                                  ? 'border-[#B85D19]/35 bg-[#FFFFFF] text-[#9A490E]'
                                  : 'border-[#154C5E]/25 bg-[#FFFFFF] text-[#154C5E]'
                                : 'border-[#D1DCDA] bg-[#FFFFFF] text-[#355059]'
                            }`}
                          >
                            <Icon className="h-4 w-4" aria-hidden="true" />
                          </div>
                          <div className="flex items-center gap-2">
                            <span
                              className="text-[0.6875rem] uppercase tracking-[0.08em] text-[#4C656D]"
                              style={{ fontFamily: 'var(--font-mono), monospace' }}
                            >
                              {symptom.code}
                            </span>
                            <span
                              className={`h-2.5 w-2.5 rounded-full ${tier.dotClass}`}
                              aria-hidden="true"
                            />
                          </div>
                        </div>

                        <div className="mt-4">
                          <span
                            className="block text-[0.975rem] font-semibold leading-[1.3] text-[#0E2830]"
                            style={{ fontFamily: 'var(--font-dm-sans), sans-serif' }}
                          >
                            {symptom.label}
                          </span>
                          <span className="mt-1 block text-xs leading-[1.5] text-[#456068]">
                            {symptom.shortHint}
                          </span>
                        </div>

                        <div className="mt-3 flex items-center justify-between border-t border-[#DCE5E3] pt-2.5">
                          <span
                            className="text-[0.6875rem] font-medium text-[#2A4750]"
                            style={{ fontFamily: 'var(--font-mono), monospace' }}
                          >
                            {symptom.windowLabel}
                          </span>
                          {isSelected && (
                            <span
                              className="inline-flex items-center gap-1 text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-[#154C5E]"
                              style={{ fontFamily: 'var(--font-mono), monospace' }}
                            >
                              Activo
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>

                <p className="mt-4 flex items-start gap-2 border border-[#D7E1DF] bg-[#F9FAF8] px-4 py-3 text-xs leading-[1.55] text-[#425B63]">
                  <Stethoscope className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#154C5E]" aria-hidden="true" />
                  <span>
                    Esta guía orienta la urgencia inicial y no reemplaza la biomicroscopía
                    ni el examen presencial con un médico veterinario oftalmólogo.
                  </span>
                </p>
              </div>

              {/* Clinical guidance box */}
              <div className="min-w-0 lg:col-span-5 lg:sticky lg:top-24">
                <article
                  aria-live="polite"
                  className={`border transition-colors ${activePriorityStyle.containerClass}`}
                >
                  <div className={`h-1 w-full ${activePriorityStyle.accentBarClass}`} />
                  <div className="p-5 sm:p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-2 border px-2.5 py-1 text-[0.6875rem] font-semibold uppercase tracking-[0.08em] ${activePriorityStyle.badgeClass}`}
                        style={{ fontFamily: 'var(--font-mono), monospace' }}
                      >
                        <span
                          className={`h-2 w-2 rounded-full ${activePriorityStyle.dotClass}`}
                          aria-hidden="true"
                        />
                        {activePriorityStyle.badgeLabel}
                      </span>
                      <span
                        className="text-[0.6875rem] uppercase tracking-[0.1em] text-[#456068]"
                        style={{ fontFamily: 'var(--font-mono), monospace' }}
                      >
                        {activeSpeciesLabel} · {activeSymptom.code}
                      </span>
                    </div>

                    <div className="mt-5 flex items-start gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center border border-[#C6D4D1] bg-[#FFFFFF] text-[#154C5E]">
                        <ActiveSymptomIcon className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <h3
                          className="text-[1.25rem] font-semibold leading-[1.2] tracking-[-0.02em] text-[#0E2830]"
                          style={{ fontFamily: 'var(--font-dm-sans), sans-serif' }}
                        >
                          {activeSymptom.label}
                        </h3>
                        <p className="mt-1 text-xs font-medium text-[#456068]">
                          Ventana sugerida: {activeSymptom.windowLabel}
                        </p>
                      </div>
                    </div>

                    <p className="mt-4 text-sm leading-[1.65] text-[#2B464F]">
                      {activeSymptom.clinicalSummary}
                    </p>

                    <div className="mt-4 border-l-2 border-[#154C5E] bg-[#FFFFFF]/85 px-3.5 py-2.5 text-xs leading-[1.6] text-[#28444D]">
                      <span className="font-semibold text-[#112A33]">
                        Nota para {activeSpeciesLabel.toLowerCase()}:{' '}
                      </span>
                      {activeSymptom.speciesNote[triageSpecies]}
                    </div>

                    <div className="mt-6 grid grid-cols-1 gap-5 border-t border-[#CBD7D5] pt-5">
                      <div>
                        <h4
                          className="flex items-center gap-2 text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-[#154C5E]"
                          style={{ fontFamily: 'var(--font-mono), monospace' }}
                        >
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          Qué hacer ahora
                        </h4>
                        <ul className="mt-2.5 space-y-2">
                          {activeSymptom.doList.map((item) => (
                            <li
                              key={item}
                              className="flex items-start gap-2.5 text-[0.845rem] leading-[1.5] text-[#1F3A42]"
                            >
                              <span
                                className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#154C5E]"
                                aria-hidden="true"
                              />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <h4
                          className="flex items-center gap-2 text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-[#843D09]"
                          style={{ fontFamily: 'var(--font-mono), monospace' }}
                        >
                          <Ban className="h-3.5 w-3.5" aria-hidden="true" />
                          Qué evitar
                        </h4>
                        <ul className="mt-2.5 space-y-2">
                          {activeSymptom.avoidList.map((item) => (
                            <li
                              key={item}
                              className="flex items-start gap-2.5 text-[0.845rem] leading-[1.5] text-[#3F291A]"
                            >
                              <span
                                className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#B85D19]"
                                aria-hidden="true"
                              />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handlePrefillFromTriage}
                      className={`mt-6 inline-flex w-full items-center justify-center gap-2 border px-5 py-3.5 text-sm font-semibold text-[#FFFFFF] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 ${
                        activeSymptom.priority === 'urgencia'
                          ? 'border-[#9A490E] bg-[#9A490E] hover:bg-[#7D3B0B] focus-visible:outline-[#9A490E]'
                          : 'border-[#154C5E] bg-[#154C5E] hover:bg-[#103A48] focus-visible:outline-[#154C5E]'
                      }`}
                    >
                      <span>Prellenar solicitud con este síntoma</span>
                      <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
                    </button>

                    {triageJustTransferred && (
                      <p className="mt-2.5 flex items-center justify-center gap-1.5 text-xs font-medium text-[#154C5E]">
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Síntoma y especie transferidos al formulario.</span>
                      </p>
                    )}
                  </div>
                </article>
              </div>
            </div>
          </div>
        </section>

        {/* 4. Specialty Procedures Accordion */}
        <section
          id="procedimientos"
          className="scroll-mt-20 border-b border-[#D1DCDA] bg-[#F9FAF8]"
        >
          <div className="mx-auto max-w-7xl px-5 py-16 sm:px-6 lg:px-10 lg:py-24">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              <div className="min-w-0 lg:col-span-4">
                <p
                  className="text-[0.6875rem] font-medium uppercase tracking-[0.15em] text-[#154C5E]"
                  style={{ fontFamily: 'var(--font-mono), monospace' }}
                >
                  02 / Módulos clínicos
                </p>
                <h2
                  className="mt-3 text-balance text-[1.95rem] font-semibold leading-[1.12] tracking-[-0.025em] text-[#0E2830] sm:text-[2.35rem]"
                  style={{ fontFamily: 'var(--font-dm-sans), sans-serif' }}
                >
                  Procedimientos explicados con claridad
                </h2>
                <p className="mt-4 text-[0.95rem] leading-[1.68] text-[#355059]">
                  Cada evaluación y cirugía sigue protocolos de microcirugía veterinaria y
                  manejo del dolor. Abre cada módulo para conocer su propósito, duración
                  estimada y cuidados de recuperación en casa.
                </p>

                <div className="mt-8 border border-[#C9D6D4] bg-[#E4ECEB]/65 p-5">
                  <p
                    className="flex items-center gap-2 text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-[#154C5E]"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    Enfoque conservador primero
                  </p>
                  <p className="mt-2 text-xs leading-[1.65] text-[#284750]">
                    Solo indicamos intervención quirúrgica cuando el diagnóstico por aumento
                    confirma un beneficio claro para la comodidad y la visión del paciente.
                  </p>
                </div>
              </div>

              <div className="min-w-0 lg:col-span-8">
                <div className="border-t border-b border-[#C5D3D1] divide-y divide-[#C5D3D1]">
                  {PROCEDURE_MODULES.map((module) => {
                    const isOpen = openProcedureId === module.id;
                    const panelId = `procedure-panel-${module.id}`;
                    const buttonId = `procedure-btn-${module.id}`;

                    return (
                      <div key={module.id} className="bg-[#FFFFFF]">
                        <h3>
                          <button
                            id={buttonId}
                            type="button"
                            aria-expanded={isOpen}
                            aria-controls={panelId}
                            onClick={() =>
                              setOpenProcedureId((prev) =>
                                prev === module.id ? null : module.id,
                              )
                            }
                            className={`flex w-full items-start justify-between gap-4 px-5 py-5 text-left transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#154C5E] sm:px-6 sm:py-6 ${
                              isOpen ? 'bg-[#F2F6F6]' : 'hover:bg-[#F7FAF9]'
                            }`}
                          >
                            <div className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-5">
                              <span
                                className="shrink-0 text-[0.75rem] font-medium tracking-[0.08em] text-[#154C5E]"
                                style={{ fontFamily: 'var(--font-mono), monospace' }}
                              >
                                {module.code}
                              </span>
                              <div className="min-w-0">
                                <span
                                  className="block text-[1.125rem] font-semibold leading-[1.25] tracking-[-0.015em] text-[#0E2830] sm:text-[1.25rem]"
                                  style={{ fontFamily: 'var(--font-dm-sans), sans-serif' }}
                                >
                                  {module.title}
                                </span>
                                <span className="mt-1.5 block text-sm leading-[1.55] text-[#456068]">
                                  {module.summary}
                                </span>
                              </div>
                            </div>

                            <span
                              className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center border transition-colors ${
                                isOpen
                                  ? 'border-[#154C5E] bg-[#154C5E] text-[#FFFFFF]'
                                  : 'border-[#C5D3D1] bg-[#FFFFFF] text-[#154C5E]'
                              }`}
                            >
                              <ChevronDown
                                className={`h-4 w-4 transition-transform duration-200 ${
                                  isOpen ? 'rotate-180' : ''
                                }`}
                                aria-hidden="true"
                              />
                            </span>
                          </button>
                        </h3>

                        {isOpen && (
                          <div
                            id={panelId}
                            role="region"
                            aria-labelledby={buttonId}
                            className="border-t border-[#DCE5E3] bg-[#FFFFFF] px-5 py-6 sm:px-6 sm:py-7"
                          >
                            <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
                              <div className="md:col-span-7">
                                <p
                                  className="text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-[#154C5E]"
                                  style={{ fontFamily: 'var(--font-mono), monospace' }}
                                >
                                  Propósito clínico
                                </p>
                                <p className="mt-2 text-sm leading-[1.68] text-[#2B464F]">
                                  {module.purpose}
                                </p>

                                <div className="mt-5">
                                  <p
                                    className="text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-[#456068]"
                                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                                  >
                                    Indicaciones habituales
                                  </p>
                                  <ul className="mt-2.5 flex flex-wrap gap-2">
                                    {module.indications.map((indication) => (
                                      <li
                                        key={indication}
                                        className="border border-[#CFDAD8] bg-[#F4F8F7] px-2.5 py-1 text-xs text-[#223F48]"
                                      >
                                        {indication}
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              </div>

                              <div className="flex flex-col justify-between gap-5 border-t border-[#DCE5E3] pt-5 md:col-span-5 md:border-l md:border-t-0 md:pl-6 md:pt-0">
                                <div className="space-y-4">
                                  <div>
                                    <p
                                      className="flex items-center gap-1.5 text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-[#154C5E]"
                                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                                    >
                                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                                      Duración estimada
                                    </p>
                                    <p className="mt-1 text-sm font-semibold text-[#0E2830]">
                                      {module.duration}
                                    </p>
                                    <p className="mt-0.5 text-xs leading-[1.5] text-[#456068]">
                                      {module.anesthesia}
                                    </p>
                                  </div>

                                  <div>
                                    <p
                                      className="text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-[#154C5E]"
                                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                                    >
                                      Recuperación
                                    </p>
                                    <p className="mt-1 text-xs leading-[1.6] text-[#2F4B54]">
                                      {module.recovery}
                                    </p>
                                  </div>
                                </div>

                                <button
                                  type="button"
                                  onClick={() => handlePrefillFromProcedure(module)}
                                  className="inline-flex w-full items-center justify-center gap-2 border border-[#154C5E]/35 bg-[#F9FAF8] px-4 py-2.5 text-xs font-semibold text-[#154C5E] transition-colors hover:border-[#154C5E] hover:bg-[#E4ECEB]"
                                >
                                  <span>Consultar por este módulo</span>
                                  <ArrowDownRight className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 5. Interactive Specialist Consultation Scheduler */}
        <section
          id="agendar"
          className="scroll-mt-20 border-b border-[#D1DCDA] bg-[#FFFFFF]"
        >
          <div className="mx-auto max-w-7xl px-5 py-16 sm:px-6 lg:px-10 lg:py-24">
            <div className="max-w-2xl">
              <p
                className="text-[0.6875rem] font-medium uppercase tracking-[0.15em] text-[#154C5E]"
                style={{ fontFamily: 'var(--font-mono), monospace' }}
              >
                03 / Solicitud de evaluación especializada
              </p>
              <h2
                className="mt-3 text-balance text-[1.95rem] font-semibold leading-[1.12] tracking-[-0.025em] text-[#0E2830] sm:text-[2.45rem]"
                style={{ fontFamily: 'var(--font-dm-sans), sans-serif' }}
              >
                Prepara tu cita oftalmológica
              </h2>
              <p className="mt-3 text-[0.975rem] leading-[1.65] text-[#355059]">
                Completa los datos básicos del paciente y genera un resumen ordenado con la
                lista de preparación previa. Si vienes desde el triaje, el motivo se carga
                automáticamente.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
              {/* Form Column */}
              <div className="min-w-0 lg:col-span-7">
                {prefillSourceLabel && (
                  <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border border-[#154C5E]/30 bg-[#EEF4F4] px-4 py-3 text-xs text-[#154C5E]">
                    <span className="flex items-center gap-2 font-medium">
                      <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>Cargado desde: {prefillSourceLabel}</span>
                    </span>
                    <button
                      type="button"
                      onClick={handleClearPrefill}
                      className="font-semibold underline underline-offset-2 hover:text-[#0E2830]"
                    >
                      Limpiar
                    </button>
                  </div>
                )}

                <form
                  onSubmit={handleSubmit}
                  noValidate
                  className="border border-[#C6D4D1] bg-[#F9FAF8] p-5 sm:p-7"
                >
                  <fieldset>
                    <legend
                      className="text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-[#154C5E]"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      Especie de la mascota
                    </legend>
                    <div className="mt-2.5 grid grid-cols-3 gap-2">
                      {SPECIES_OPTIONS.map((option) => {
                        const isSelected = formSpecies === option.id;
                        return (
                          <button
                            key={option.id}
                            type="button"
                            aria-pressed={isSelected}
                            onClick={() => {
                              setFormSpecies(option.id);
                              setSubmitted(null);
                            }}
                            className={`border px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#154C5E] ${
                              isSelected
                                ? 'border-[#154C5E] bg-[#154C5E] text-[#FFFFFF]'
                                : 'border-[#C5D3D1] bg-[#FFFFFF] text-[#28444D] hover:border-[#154C5E]/60'
                            }`}
                          >
                            {option.label}
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>

                  <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="ocuvet-pet-name"
                        className="block text-xs font-semibold text-[#18353E]"
                      >
                        Nombre de la mascota
                      </label>
                      <input
                        id="ocuvet-pet-name"
                        type="text"
                        value={petName}
                        onChange={(e) => {
                          setPetName(e.target.value);
                          setSubmitted(null);
                          if (formErrors.petName) {
                            setFormErrors((prev) => ({ ...prev, petName: undefined }));
                          }
                        }}
                        placeholder="Ej. Bruno"
                        aria-invalid={Boolean(formErrors.petName)}
                        aria-describedby={formErrors.petName ? 'err-pet-name' : undefined}
                        className={`mt-1.5 w-full border bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#0E2830] placeholder:text-[#6B8188] focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-[#154C5E] ${
                          formErrors.petName ? 'border-[#B85D19]' : 'border-[#BFCED0]'
                        }`}
                      />
                      {formErrors.petName && (
                        <p id="err-pet-name" className="mt-1.5 text-xs font-medium text-[#843D09]">
                          {formErrors.petName}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="ocuvet-guardian-name"
                        className="block text-xs font-semibold text-[#18353E]"
                      >
                        Nombre del tutor
                      </label>
                      <input
                        id="ocuvet-guardian-name"
                        type="text"
                        value={guardianName}
                        onChange={(e) => {
                          setGuardianName(e.target.value);
                          setSubmitted(null);
                          if (formErrors.guardianName) {
                            setFormErrors((prev) => ({ ...prev, guardianName: undefined }));
                          }
                        }}
                        placeholder="Ej. Carolina Paredes"
                        aria-invalid={Boolean(formErrors.guardianName)}
                        aria-describedby={
                          formErrors.guardianName ? 'err-guardian-name' : undefined
                        }
                        className={`mt-1.5 w-full border bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#0E2830] placeholder:text-[#6B8188] focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-[#154C5E] ${
                          formErrors.guardianName ? 'border-[#B85D19]' : 'border-[#BFCED0]'
                        }`}
                      />
                      {formErrors.guardianName && (
                        <p
                          id="err-guardian-name"
                          className="mt-1.5 text-xs font-medium text-[#843D09]"
                        >
                          {formErrors.guardianName}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="mt-5">
                    <label
                      htmlFor="ocuvet-phone"
                      className="block text-xs font-semibold text-[#18353E]"
                    >
                      Teléfono o WhatsApp de contacto
                    </label>
                    <input
                      id="ocuvet-phone"
                      type="tel"
                      inputMode="tel"
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        setSubmitted(null);
                        if (formErrors.phone) {
                          setFormErrors((prev) => ({ ...prev, phone: undefined }));
                        }
                      }}
                      placeholder="Ej. 987 654 321"
                      aria-invalid={Boolean(formErrors.phone)}
                      aria-describedby={formErrors.phone ? 'err-phone' : undefined}
                      className={`mt-1.5 w-full border bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#0E2830] placeholder:text-[#6B8188] focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-[#154C5E] ${
                        formErrors.phone ? 'border-[#B85D19]' : 'border-[#BFCED0]'
                      }`}
                    />
                    {formErrors.phone && (
                      <p id="err-phone" className="mt-1.5 text-xs font-medium text-[#843D09]">
                        {formErrors.phone}
                      </p>
                    )}
                  </div>

                  <fieldset className="mt-6">
                    <legend className="block text-xs font-semibold text-[#18353E]">
                      Modalidad de atención
                    </legend>
                    <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                      {MODALITY_OPTIONS.map((option) => {
                        const isSelected = modality === option.id;
                        const dotColor =
                          option.accent === 'amber'
                            ? 'bg-[#B85D19]'
                            : option.accent === 'petrol'
                              ? 'bg-[#154C5E]'
                              : 'bg-[#4D6E73]';
                        return (
                          <button
                            key={option.id}
                            type="button"
                            aria-pressed={isSelected}
                            onClick={() => {
                              setModality(option.id);
                              setSubmitted(null);
                            }}
                            className={`flex flex-col items-start border p-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#154C5E] ${
                              isSelected
                                ? option.accent === 'amber'
                                  ? 'border-[#B85D19] bg-[#FDF6F0]'
                                  : 'border-[#154C5E] bg-[#EEF4F4]'
                                : 'border-[#C5D3D1] bg-[#FFFFFF] hover:border-[#154C5E]/55'
                            }`}
                          >
                            <span className="flex items-center gap-2">
                              <span
                                className={`h-2 w-2 shrink-0 rounded-full ${dotColor}`}
                                aria-hidden="true"
                              />
                              <span className="text-xs font-semibold text-[#0E2830]">
                                {option.label}
                              </span>
                            </span>
                            <span className="mt-1.5 text-[0.75rem] leading-[1.45] text-[#456068]">
                              {option.description}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>

                  {modality === 'derivacion' && (
                    <div className="mt-5">
                      <label
                        htmlFor="ocuvet-referring-vet"
                        className="block text-xs font-semibold text-[#18353E]"
                      >
                        Médico veterinario o clínica referente (opcional)
                      </label>
                      <input
                        id="ocuvet-referring-vet"
                        type="text"
                        value={referringVet}
                        onChange={(e) => {
                          setReferringVet(e.target.value);
                          setSubmitted(null);
                        }}
                        placeholder="Ej. Clínica Veterinaria / MV tratante"
                        className="mt-1.5 w-full border border-[#BFCED0] bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#0E2830] placeholder:text-[#6B8188] focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-[#154C5E]"
                      />
                    </div>
                  )}

                  <div className="mt-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label
                        htmlFor="ocuvet-symptom-summary"
                        className="block text-xs font-semibold text-[#18353E]"
                      >
                        Resumen de síntomas o motivo de consulta
                      </label>
                      <button
                        type="button"
                        onClick={() => scrollToSection('triaje')}
                        className="text-xs font-medium text-[#154C5E] underline underline-offset-2 hover:text-[#0E2830]"
                      >
                        Usar triaje ocular
                      </button>
                    </div>
                    <textarea
                      id="ocuvet-symptom-summary"
                      rows={4}
                      value={symptomSummary}
                      onChange={(e) => {
                        setSymptomSummary(e.target.value);
                        setSubmitted(null);
                        if (formErrors.symptomSummary) {
                          setFormErrors((prev) => ({ ...prev, symptomSummary: undefined }));
                        }
                      }}
                      placeholder="Cuenta cuándo inició el signo, si afecta uno o ambos ojos y si ya recibió gotas."
                      aria-invalid={Boolean(formErrors.symptomSummary)}
                      aria-describedby={
                        formErrors.symptomSummary ? 'err-symptom-summary' : undefined
                      }
                      className={`mt-1.5 w-full resize-y border bg-[#FFFFFF] px-3.5 py-2.5 text-sm leading-[1.55] text-[#0E2830] placeholder:text-[#6B8188] focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-[#154C5E] ${
                        formErrors.symptomSummary ? 'border-[#B85D19]' : 'border-[#BFCED0]'
                      }`}
                    />
                    {formErrors.symptomSummary && (
                      <p
                        id="err-symptom-summary"
                        className="mt-1.5 text-xs font-medium text-[#843D09]"
                      >
                        {formErrors.symptomSummary}
                      </p>
                    )}
                  </div>

                  <div className="mt-6 flex flex-col gap-3 border-t border-[#D6E0DE] pt-5 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-xs leading-[1.5] text-[#456068]">
                      Demostración interactiva: no se envían datos fuera de esta página.
                    </p>
                    <button
                      type="submit"
                      className="inline-flex shrink-0 items-center justify-center gap-2 border border-[#154C5E] bg-[#154C5E] px-6 py-3 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#103A48] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#154C5E]"
                    >
                      <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
                      <span>Generar resumen de cita</span>
                    </button>
                  </div>
                </form>
              </div>

              {/* Appointment Summary Card & Pre-Visit Checklist */}
              <aside className="min-w-0 lg:col-span-5 lg:sticky lg:top-24" aria-live="polite">
                <div className="border border-[#BFCED0] bg-[#FFFFFF]">
                  <div
                    className={`h-1 w-full ${
                      (submitted?.modality ?? modality) === 'prioridad'
                        ? 'bg-[#B85D19]'
                        : 'bg-[#154C5E]'
                    }`}
                  />
                  <div className="border-b border-[#DCE5E3] bg-[#E4ECEB]/55 px-5 py-4 sm:px-6">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className="text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-[#154C5E]"
                        style={{ fontFamily: 'var(--font-mono), monospace' }}
                      >
                        {submitted ? 'Resumen listo para confirmar' : 'Vista previa de solicitud'}
                      </span>
                      <span
                        className="border border-[#BFCED0] bg-[#FFFFFF] px-2 py-0.5 text-[0.6875rem] font-medium text-[#154C5E]"
                        style={{ fontFamily: 'var(--font-mono), monospace' }}
                      >
                        {submitted ? submitted.reference : 'BORRADOR'}
                      </span>
                    </div>
                  </div>

                  <div className="p-5 sm:p-6">
                    {submitted && (
                      <div className="mb-5 flex items-start gap-2.5 border border-[#154C5E]/25 bg-[#EEF4F4] px-3.5 py-3 text-xs leading-[1.55] text-[#133D4A]">
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#154C5E]"
                          aria-hidden="true"
                        />
                        <span>
                          Ficha generada correctamente. Revisa los datos y marca la lista
                          previa antes de acudir a tu evaluación en Miraflores.
                        </span>
                      </div>
                    )}

                    <dl className="divide-y divide-[#E3ECEA] text-sm">
                      <div className="flex justify-between gap-4 py-2.5">
                        <dt className="text-[#456068]">Paciente</dt>
                        <dd className="text-right font-semibold text-[#0E2830]">
                          {(submitted?.petName ?? petName.trim()) || 'Sin indicar'} ·{' '}
                          {formSpeciesLabel}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-4 py-2.5">
                        <dt className="text-[#456068]">Tutor</dt>
                        <dd className="text-right font-medium text-[#0E2830]">
                          {(submitted?.guardianName ?? guardianName.trim()) || 'Sin indicar'}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-4 py-2.5">
                        <dt className="text-[#456068]">Contacto</dt>
                        <dd
                          className="text-right text-xs font-medium text-[#0E2830]"
                          style={{ fontFamily: 'var(--font-mono), monospace' }}
                        >
                          {(submitted?.phone ?? phone.trim()) || '—'}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-4 py-2.5">
                        <dt className="text-[#456068]">Modalidad</dt>
                        <dd className="text-right">
                          <span
                            className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                              (submitted?.modality ?? modality) === 'prioridad'
                                ? 'text-[#843D09]'
                                : 'text-[#154C5E]'
                            }`}
                          >
                            <span
                              className={`h-2 w-2 rounded-full ${
                                (submitted?.modality ?? modality) === 'prioridad'
                                  ? 'bg-[#B85D19]'
                                  : 'bg-[#154C5E]'
                              }`}
                              aria-hidden="true"
                            />
                            {formModalityObj.label}
                          </span>
                        </dd>
                      </div>
                      {(submitted?.referringVet || (modality === 'derivacion' && referringVet.trim())) && (
                        <div className="flex justify-between gap-4 py-2.5">
                          <dt className="text-[#456068]">Referente</dt>
                          <dd className="text-right font-medium text-[#0E2830]">
                            {submitted?.referringVet || referringVet.trim()}
                          </dd>
                        </div>
                      )}
                      {priorityContext && (
                        <div className="flex justify-between gap-4 py-2.5">
                          <dt className="text-[#456068]">Triaje asociado</dt>
                          <dd
                            className={`text-right text-[0.6875rem] font-semibold uppercase tracking-[0.06em] ${
                              priorityContext === 'urgencia'
                                ? 'text-[#843D09]'
                                : priorityContext === 'prioritaria'
                                  ? 'text-[#154C5E]'
                                  : 'text-[#28474D]'
                            }`}
                            style={{ fontFamily: 'var(--font-mono), monospace' }}
                          >
                            {PRIORITY_STYLES[priorityContext].badgeLabel}
                          </dd>
                        </div>
                      )}
                    </dl>

                    {(submitted?.symptomSummary || symptomSummary.trim()) && (
                      <div className="mt-4 border-t border-[#E3ECEA] pt-4">
                        <p
                          className="text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-[#456068]"
                          style={{ fontFamily: 'var(--font-mono), monospace' }}
                        >
                          Motivo registrado
                        </p>
                        <p className="mt-1.5 break-words text-xs leading-[1.6] text-[#28444D]">
                          {submitted?.symptomSummary || symptomSummary.trim()}
                        </p>
                      </div>
                    )}

                    {/* Pre-visit checklist */}
                    <div className="mt-6 border-t border-[#C5D3D1] pt-5">
                      <p
                        className="text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-[#154C5E]"
                        style={{ fontFamily: 'var(--font-mono), monospace' }}
                      >
                        Lista previa a la visita
                      </p>
                      <ul className="mt-3 space-y-2.5">
                        {checklistItems.map((item, idx) => {
                          const isChecked = Boolean(checkedChecklist[idx]);
                          return (
                            <li key={item}>
                              <button
                                type="button"
                                aria-pressed={isChecked}
                                onClick={() => handleToggleChecklist(idx)}
                                className="flex w-full items-start gap-2.5 text-left text-xs leading-[1.55] text-[#2B464F] transition-colors hover:text-[#0E2830]"
                              >
                                <span
                                  className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center border transition-colors ${
                                    isChecked
                                      ? 'border-[#154C5E] bg-[#154C5E] text-[#FFFFFF]'
                                      : 'border-[#9FB3B6] bg-[#FFFFFF]'
                                  }`}
                                >
                                  {isChecked && <Check className="h-3 w-3" aria-hidden="true" />}
                                </span>
                                <span className={isChecked ? 'line-through text-[#60777F]' : ''}>
                                  {item}
                                </span>
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    </div>

                    {submitted && (
                      <div className="mt-6 flex flex-col gap-2.5 border-t border-[#E3ECEA] pt-5 sm:flex-row">
                        <button
                          type="button"
                          onClick={() => void handleCopySummary()}
                          className="inline-flex flex-1 items-center justify-center gap-2 border border-[#154C5E] bg-[#154C5E] px-4 py-2.5 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#103A48]"
                        >
                          {copiedSummary ? (
                            <>
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Resumen copiado</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Copiar resumen</span>
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setSubmitted(null);
                            setCopiedSummary(false);
                          }}
                          className="inline-flex items-center justify-center border border-[#BFCED0] bg-[#FFFFFF] px-4 py-2.5 text-xs font-semibold text-[#154C5E] transition-colors hover:bg-[#F2F6F6]"
                        >
                          Editar datos
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </aside>
            </div>
          </div>
        </section>
      </main>

      {/* 6. Calm Medical Footer */}
      <footer
        id="sede"
        className="scroll-mt-20 bg-[#E4ECEB]/70 pt-16 pb-24 text-[#1E3A43]"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 gap-10 border-b border-[#C0CFCD] pb-12 md:grid-cols-12">
            <div className="min-w-0 md:col-span-5">
              <div className="flex items-center gap-3">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 32 32"
                  className="h-7 w-7 shrink-0 text-[#154C5E]"
                  fill="none"
                >
                  <rect
                    x="1.5"
                    y="1.5"
                    width="29"
                    height="29"
                    rx="2"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  />
                  <circle cx="16" cy="16" r="7.5" stroke="currentColor" strokeWidth="1.5" />
                  <circle cx="16" cy="16" r="2.2" fill="currentColor" />
                </svg>
                <div className="leading-none">
                  <span
                    className="block text-lg font-semibold tracking-[-0.025em] text-[#0E2830]"
                    style={{ fontFamily: 'var(--font-dm-sans), sans-serif' }}
                  >
                    Ocuvet Oftalmología
                  </span>
                  <span
                    className="mt-0.5 block text-[0.625rem] uppercase tracking-[0.14em] text-[#3F5A62]"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    Servicio Veterinario Especializado
                  </span>
                </div>
              </div>

              <p className="mt-4 max-w-sm text-sm leading-[1.65] text-[#334F58]">
                Diagnóstico ocular de precisión, microcirugía corneal, párpados y atención
                por derivación para perros, gatos y mascotas exóticas.
              </p>

              <p className="mt-5 inline-flex items-start gap-2 border border-[#B5C6C4] bg-[#F9FAF8] px-3.5 py-2.5 text-xs font-medium leading-[1.5] text-[#28444D]">
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B85D19]" aria-hidden="true" />
                <span>Orientación referencial — no reemplaza evaluación presencial</span>
              </p>
            </div>

            <div className="min-w-0 md:col-span-4">
              <p
                className="text-[0.6875rem] font-semibold uppercase tracking-[0.14em] text-[#154C5E]"
                style={{ fontFamily: 'var(--font-mono), monospace' }}
              >
                Ubicación y atención
              </p>
              <ul className="mt-4 space-y-3 text-sm text-[#28444D]">
                <li className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#154C5E]" aria-hidden="true" />
                  <span>Miraflores, Lima · Atención previa cita en sala tranquila</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#154C5E]" aria-hidden="true" />
                  <span>Horario referencial: Lun–Vie 9:00–19:00 · Sáb 9:00–14:00</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <PhoneCall className="mt-0.5 h-4 w-4 shrink-0 text-[#154C5E]" aria-hidden="true" />
                  <span>Prioridad ocular y derivaciones clínicas con coordinación directa</span>
                </li>
              </ul>
            </div>

            <div className="min-w-0 md:col-span-3">
              <p
                className="text-[0.6875rem] font-semibold uppercase tracking-[0.14em] text-[#154C5E]"
                style={{ fontFamily: 'var(--font-mono), monospace' }}
              >
                Secciones
              </p>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('triaje')}
                    className="text-[#28444D] transition-colors hover:text-[#154C5E] hover:underline underline-offset-4"
                  >
                    Triaje ocular inmediato
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('procedimientos')}
                    className="text-[#28444D] transition-colors hover:text-[#154C5E] hover:underline underline-offset-4"
                  >
                    Módulos de procedimientos
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('agendar')}
                    className="text-[#28444D] transition-colors hover:text-[#154C5E] hover:underline underline-offset-4"
                  >
                    Solicitud de evaluación
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-6 flex flex-col justify-between gap-2 text-xs text-[#415C64] sm:flex-row sm:items-center">
            <p>Concepto de rediseño funcional — Caso de estudio de portafolio</p>
            <p
              className="uppercase tracking-[0.12em]"
              style={{ fontFamily: 'var(--font-mono), monospace' }}
            >
              Ocuvet · Miraflores, Lima
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default OcuvetOftalmologiaSite;
