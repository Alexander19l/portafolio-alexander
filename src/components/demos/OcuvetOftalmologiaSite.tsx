'use client';

import { useState, type FormEvent } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import {
  Activity,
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
  accent: 'teal' | 'amber' | 'mint';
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

interface PriorityVisual {
  badgeLabel: string;
  shortTag: string;
  panelClass: string;
  badgeClass: string;
  dotClass: string;
  accentLineClass: string;
  selectedCardClass: string;
  selectedIconClass: string;
  actionButtonClass: string;
  activeTextClass: string;
}

const FONT_DISPLAY = { fontFamily: 'var(--font-dm-sans), sans-serif' };
const FONT_BODY = { fontFamily: 'var(--font-jakarta), sans-serif' };
const FONT_MONO = { fontFamily: 'var(--font-mono), monospace' };

const SPATIAL_EASE = [0.22, 1, 0.36, 1] as const;

const GLASS_CARD =
  'rounded-3xl border border-white/85 bg-white/75 backdrop-blur-xl shadow-[0_18px_45px_rgba(12,62,76,0.08)]';

const GLASS_SHELL =
  'rounded-[2rem] border border-white/85 bg-white/72 backdrop-blur-xl shadow-[0_22px_55px_rgba(12,62,76,0.09)]';

const SPECIES_OPTIONS: readonly SpeciesOption[] = [
  {
    id: 'perro',
    label: 'Perro',
    handlingTip:
      'Usa un collar isabelino rígido si intenta rascarse o frotarse el rostro contra los muebles.',
  },
  {
    id: 'gato',
    label: 'Gato',
    handlingTip:
      'Trasládalo en una transportadora rígida cubierta con una manta para reducir el estrés y la luz directa.',
  },
  {
    id: 'exotico',
    label: 'Exótico',
    handlingTip:
      'Mantén un ambiente silencioso, temperatura estable y una transportadora ventilada sin heno suelto cerca del ojo.',
  },
];

const PRIORITY_STYLES: Record<PriorityTier, PriorityVisual> = {
  urgencia: {
    badgeLabel: 'Urgencia inmediata · Hoy',
    shortTag: 'Hoy',
    panelClass:
      'border-[#FCA5A5]/70 bg-gradient-to-br from-white/85 via-[#FEF2F2]/85 to-white/78 shadow-[0_22px_55px_rgba(185,28,28,0.09)]',
    badgeClass: 'border-[#FCA5A5]/80 bg-[#FEF2F2] text-[#B91C1C]',
    dotClass: 'bg-[#DC2626]',
    accentLineClass: 'from-[#DC2626] via-[#EF4444] to-[#D97706]',
    selectedCardClass:
      'border-[#DC2626]/55 bg-gradient-to-br from-white/95 to-[#FEF2F2]/85 shadow-[0_14px_34px_rgba(185,28,28,0.12)] ring-2 ring-[#DC2626]/15',
    selectedIconClass:
      'border-[#FCA5A5]/70 bg-[#FEF2F2] text-[#B91C1C] shadow-[0_6px_16px_rgba(185,28,28,0.12)]',
    actionButtonClass:
      'bg-[#B91C1C] hover:bg-[#991B1B] shadow-[0_12px_28px_rgba(185,28,28,0.24)] focus-visible:outline-[#B91C1C]',
    activeTextClass: 'text-[#B91C1C]',
  },
  prioritaria: {
    badgeLabel: 'Atención prioritaria · 24–48h',
    shortTag: '24–48h',
    panelClass:
      'border-[#FCD34D]/75 bg-gradient-to-br from-white/85 via-[#FFFBEB]/85 to-white/78 shadow-[0_22px_55px_rgba(217,119,6,0.09)]',
    badgeClass: 'border-[#FCD34D]/90 bg-[#FFFBEB] text-[#92400E]',
    dotClass: 'bg-[#D97706]',
    accentLineClass: 'from-[#D97706] via-[#F59E0B] to-[#0B6E7D]',
    selectedCardClass:
      'border-[#D97706]/55 bg-gradient-to-br from-white/95 to-[#FFFBEB]/85 shadow-[0_14px_34px_rgba(217,119,6,0.12)] ring-2 ring-[#D97706]/18',
    selectedIconClass:
      'border-[#FCD34D]/80 bg-[#FFFBEB] text-[#B45309] shadow-[0_6px_16px_rgba(217,119,6,0.12)]',
    actionButtonClass:
      'bg-[#D97706] hover:bg-[#B45309] shadow-[0_12px_28px_rgba(217,119,6,0.24)] focus-visible:outline-[#D97706]',
    activeTextClass: 'text-[#92400E]',
  },
  programada: {
    badgeLabel: 'Consulta programada',
    shortTag: 'Programada',
    panelClass:
      'border-[#6EE7B7]/75 bg-gradient-to-br from-white/85 via-[#ECFDF5]/80 to-white/78 shadow-[0_22px_55px_rgba(16,185,129,0.09)]',
    badgeClass: 'border-[#6EE7B7]/85 bg-[#ECFDF5] text-[#047857]',
    dotClass: 'bg-[#10B981]',
    accentLineClass: 'from-[#10B981] via-[#14B8A6] to-[#0B6E7D]',
    selectedCardClass:
      'border-[#10B981]/55 bg-gradient-to-br from-white/95 to-[#ECFDF5]/85 shadow-[0_14px_34px_rgba(16,185,129,0.12)] ring-2 ring-[#10B981]/18',
    selectedIconClass:
      'border-[#6EE7B7]/80 bg-[#ECFDF5] text-[#047857] shadow-[0_6px_16px_rgba(16,185,129,0.12)]',
    actionButtonClass:
      'bg-[#0B6E7D] hover:bg-[#085865] shadow-[0_12px_28px_rgba(11,110,125,0.24)] focus-visible:outline-[#0B6E7D]',
    activeTextClass: 'text-[#047857]',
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
    prefillNote:
      'Ojo cerrado o parpadeo constante observado hoy. Requiere descarte de lesión corneal.',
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
    prefillNote:
      'Enrojecimiento ocular repentino. Solicito evaluación prioritaria para descartar inflamación interna.',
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
    prefillNote:
      'Se observa opacidad o nube blanca/azulada en el ojo. Solicito evaluación con lámpara de hendidura.',
  },
  {
    id: 'secrecion',
    code: 'SX-04',
    label: 'Secreción espesa',
    shortHint: 'Mucosidad amarilla, verdosa o abundante',
    priority: 'programada',
    windowLabel: 'Próximos días',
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
    prefillNote:
      'Secreción ocular espesa recurrente. Solicito consulta programada para evaluación lagrimal y corneal.',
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
    prefillNote:
      'Desorientación o posible pérdida visual súbita. Solicito atención urgente para evaluación de retina y presión.',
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
    accent: 'mint',
  },
  {
    id: 'derivacion',
    label: 'Derivación de veterinario',
    description: 'Informe conjunto para clínicas y médicos referentes.',
    accent: 'teal',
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

function OcuvetLensMark({ className = 'h-8 w-8' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 36 36"
      className={className}
      fill="none"
    >
      <circle cx="18" cy="18" r="15.5" stroke="currentColor" strokeOpacity="0.28" strokeWidth="1.5" />
      <circle cx="18" cy="18" r="10.5" stroke="currentColor" strokeWidth="1.75" />
      <circle cx="18" cy="18" r="4" fill="currentColor" />
      <path
        d="M11.8 12.6C13.4 10.6 15.8 9.4 18.5 9.4"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeOpacity="0.7"
      />
      <circle cx="23.2" cy="12.8" r="1.6" fill="#10B981" />
    </svg>
  );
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
  const checkedCount = checklistItems.reduce(
    (acc, _, idx) => (checkedChecklist[idx] ? acc + 1 : acc),
    0,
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
    scrollToSection('evaluacion');
  }

  function handlePrefillFromProcedure(module: ProcedureModule) {
    setModality(
      module.id === 'cornea' || module.id === 'glaucoma' ? 'prioridad' : 'programada',
    );
    setPriorityContext(null);
    setSymptomSummary(
      `Consulta sobre ${module.title} (${module.code}). Deseo orientación para una evaluación presencial.`,
    );
    setPrefillSourceLabel(`Módulo clínico ${module.code}: ${module.title}`);
    setSubmitted(null);
    setFormErrors((prev) => ({ ...prev, symptomSummary: undefined }));
    scrollToSection('evaluacion');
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

  const effectiveModality = submitted?.modality ?? modality;

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="relative min-h-screen w-full overflow-x-clip bg-gradient-to-br from-[#EAF4F7] via-[#F2F8FA] to-[#D6EBF0] text-[#0E2A33] antialiased selection:bg-[#0B6E7D] selection:text-white"
        style={FONT_BODY}
      >
        {/* Soft luminous ambient spatial halos */}
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-0 overflow-hidden">
          <div className="absolute -top-24 -left-24 h-[34rem] w-[34rem] rounded-full bg-white/75 blur-3xl" />
          <div className="absolute top-[20%] -right-28 h-[32rem] w-[32rem] rounded-full bg-[#0B6E7D]/10 blur-3xl" />
          <div className="absolute bottom-[18%] left-[8%] h-[28rem] w-[28rem] rounded-full bg-[#10B981]/10 blur-3xl" />
          <div className="absolute -bottom-24 right-[14%] h-[26rem] w-[26rem] rounded-full bg-white/70 blur-3xl" />
        </div>

        {/* 1. Floating Spatial Glass Dock Navbar */}
        <div className="sticky top-0 z-40 px-3 pt-3 sm:px-5 sm:pt-4">
          <header className="mx-auto max-w-4xl rounded-full border border-white bg-white/80 px-2.5 py-2 shadow-[0_14px_40px_rgba(12,62,76,0.12)] backdrop-blur-xl sm:px-4">
            <div className="flex items-center justify-between gap-2 sm:gap-4">
              <a
                href="#inicio"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('inicio');
                }}
                className="flex min-w-0 shrink-0 items-center gap-2 rounded-full px-1 py-0.5 transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B6E7D]"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white bg-gradient-to-br from-[#EAF6F8] to-white text-[#0B6E7D] shadow-[0_4px_14px_rgba(11,110,125,0.16)]">
                  <OcuvetLensMark className="h-6 w-6" />
                </span>
                <span className="min-w-0 leading-none">
                  <span
                    className="block text-[0.98rem] font-semibold tracking-[-0.025em] text-[#0E2A33]"
                    style={FONT_DISPLAY}
                  >
                    Ocuvet
                  </span>
                  <span
                    className="mt-0.5 flex items-center gap-1.5 whitespace-nowrap text-[0.6rem] font-medium text-[#35555F]"
                    style={FONT_MONO}
                  >
                    <span
                      className="relative flex h-1.5 w-1.5 shrink-0"
                      aria-hidden="true"
                    >
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#10B981] opacity-65" />
                      <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#10B981]" />
                    </span>
                    <span className="hidden sm:inline">Sala Miraflores · En atención</span>
                    <span className="sm:hidden">Miraflores · Activo</span>
                  </span>
                </span>
              </a>

              <nav
                aria-label="Navegación principal"
                className="hidden items-center gap-1 rounded-full border border-white/80 bg-[#EAF4F7]/65 p-1 md:flex"
              >
                <a
                  href="#triaje"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection('triaje');
                  }}
                  className="whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold text-[#2E4F59] transition-colors hover:bg-white/90 hover:text-[#0B6E7D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B6E7D]"
                >
                  Triaje
                </a>
                <a
                  href="#procedimientos"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection('procedimientos');
                  }}
                  className="whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold text-[#2E4F59] transition-colors hover:bg-white/90 hover:text-[#0B6E7D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B6E7D]"
                >
                  Procedimientos
                </a>
                <a
                  href="#evaluacion"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection('evaluacion');
                  }}
                  className="whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold text-[#2E4F59] transition-colors hover:bg-white/90 hover:text-[#0B6E7D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B6E7D]"
                >
                  Evaluación
                </a>
              </nav>

              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => scrollToSection('triaje')}
                  className="hidden items-center gap-1.5 whitespace-nowrap rounded-full bg-[#0B6E7D] px-4 py-2 text-xs font-semibold text-white shadow-[0_8px_22px_rgba(11,110,125,0.28)] transition-all hover:bg-[#085865] hover:shadow-[0_10px_26px_rgba(11,110,125,0.34)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B6E7D] md:inline-flex"
                >
                  <span>Orientación</span>
                  <ArrowDownRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
                  aria-expanded={mobileMenuOpen}
                  aria-controls="ocuvet-mobile-nav"
                  onClick={() => setMobileMenuOpen((prev) => !prev)}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white bg-[#EAF4F7]/85 text-[#0B6E7D] shadow-sm transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B6E7D] md:hidden"
                >
                  {mobileMenuOpen ? (
                    <X className="h-4.5 w-4.5" aria-hidden="true" />
                  ) : (
                    <Menu className="h-4.5 w-4.5" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>
          </header>

          {/* Floating Glass Mobile Drawer */}
          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.nav
                id="ocuvet-mobile-nav"
                aria-label="Menú móvil"
                initial={{ opacity: 0, y: -8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.98 }}
                transition={{ duration: 0.22, ease: SPATIAL_EASE }}
                className="mx-auto mt-2.5 max-w-4xl rounded-3xl border border-white bg-white/90 p-3 shadow-[0_22px_50px_rgba(12,62,76,0.16)] backdrop-blur-2xl md:hidden"
              >
                <div className="flex flex-col gap-1">
                  {[
                    { id: 'triaje', label: 'Triaje ocular' },
                    { id: 'procedimientos', label: 'Procedimientos' },
                    { id: 'evaluacion', label: 'Solicitar evaluación' },
                    { id: 'sede', label: 'Sede Miraflores' },
                  ].map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => scrollToSection(item.id)}
                      className="flex w-full items-center justify-between rounded-2xl px-4 py-3 text-left text-sm font-semibold text-[#0E2A33] transition-colors hover:bg-[#EAF4F7]/90"
                    >
                      <span>{item.label}</span>
                      <ArrowRight className="h-4 w-4 text-[#0B6E7D]" aria-hidden="true" />
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => scrollToSection('triaje')}
                  className="mt-2.5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0B6E7D] px-4 py-3 text-xs font-semibold text-white shadow-[0_10px_24px_rgba(11,110,125,0.26)]"
                >
                  <span>Iniciar orientación rápida</span>
                  <ArrowDownRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </motion.nav>
            )}
          </AnimatePresence>
        </div>

        <main className="relative z-10">
          {/* 2. Luminous Medical Bento Hero */}
          <section
            id="inicio"
            className="mx-auto max-w-7xl px-4 pt-6 pb-12 sm:px-6 sm:pt-9 lg:px-10 lg:pt-12 lg:pb-16"
          >
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-6">
              {/* Main Spatial Intro Glass Panel */}
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, ease: SPATIAL_EASE }}
                className={`${GLASS_SHELL} flex min-w-0 flex-col justify-between p-6 sm:p-8 lg:col-span-6 lg:p-10`}
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className="inline-flex items-center gap-2 rounded-full border border-[#6EE7B7]/80 bg-[#ECFDF5]/90 px-3 py-1 text-[0.6875rem] font-semibold text-[#047857]"
                      style={FONT_MONO}
                    >
                      <span
                        className="h-2 w-2 rounded-full bg-[#10B981]"
                        aria-hidden="true"
                      />
                      Miraflores, Lima
                    </span>
                    <span
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/90 bg-white/75 px-3 py-1 text-[0.6875rem] font-medium text-[#35555F]"
                      style={FONT_MONO}
                    >
                      Oftalmología &amp; Microcirugía
                    </span>
                  </div>

                  <h1
                    className="mt-6 text-balance text-[2.05rem] font-semibold leading-[1.09] tracking-[-0.03em] text-[#0E2A33] sm:text-[2.7rem] lg:text-[3.05rem]"
                    style={FONT_DISPLAY}
                  >
                    Cuidado ocular claro y sereno para quien te acompaña siempre
                  </h1>

                  <p className="mt-5 max-w-xl text-[0.975rem] leading-[1.68] text-[#35555F] sm:text-[1.03rem]">
                    Atención hiperespecializada en microcirugía corneal, párpados y
                    biomicroscopía con lámpara de hendidura. Trabajamos en una sala de
                    bajo estrés, explicando cada hallazgo con cercanía y en coordinación
                    directa con tu veterinario de cabecera.
                  </p>

                  <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
                    <button
                      type="button"
                      onClick={() => scrollToSection('triaje')}
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-[#0B6E7D] px-6 py-3.5 text-sm font-semibold text-white shadow-[0_12px_30px_rgba(11,110,125,0.28)] transition-all hover:-translate-y-0.5 hover:bg-[#085865] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B6E7D]"
                    >
                      <span>Hacer triaje ocular</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => scrollToSection('evaluacion')}
                      className="inline-flex items-center justify-center gap-2 rounded-full border border-white bg-white/85 px-6 py-3.5 text-sm font-semibold text-[#0B6E7D] shadow-[0_8px_22px_rgba(12,62,76,0.08)] backdrop-blur-md transition-all hover:-translate-y-0.5 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B6E7D]"
                    >
                      <span>Solicitar evaluación</span>
                    </button>
                  </div>
                </div>

                {/* Nested Bento Telemetry Strip */}
                <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="rounded-2xl border border-white/90 bg-white/65 p-3.5 backdrop-blur-md">
                    <p
                      className="text-[0.65rem] font-semibold uppercase tracking-[0.12em] text-[#0B6E7D]"
                      style={FONT_MONO}
                    >
                      01 · Óptica
                    </p>
                    <p className="mt-1 text-xs font-semibold leading-[1.4] text-[#0E2A33]">
                      Lámpara de hendidura y tonometría
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/90 bg-white/65 p-3.5 backdrop-blur-md">
                    <p
                      className="text-[0.65rem] font-semibold uppercase tracking-[0.12em] text-[#047857]"
                      style={FONT_MONO}
                    >
                      02 · Especies
                    </p>
                    <p className="mt-1 text-xs font-semibold leading-[1.4] text-[#0E2A33]">
                      Perros, gatos y mascotas exóticas
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/90 bg-white/65 p-3.5 backdrop-blur-md">
                    <p
                      className="text-[0.65rem] font-semibold uppercase tracking-[0.12em] text-[#B45309]"
                      style={FONT_MONO}
                    >
                      03 · Red clínica
                    </p>
                    <p className="mt-1 text-xs font-semibold leading-[1.4] text-[#0E2A33]">
                      Informe directo a tu veterinario
                    </p>
                  </div>
                </div>
              </motion.div>

              {/* Right Medical Bento Photo & Floating Glass Chips */}
              <div className="flex min-w-0 flex-col gap-4 lg:col-span-6 lg:gap-5">
                <motion.figure
                  initial={{ opacity: 0, y: 20, scale: 0.985 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.62, delay: 0.08, ease: SPATIAL_EASE }}
                  className="relative flex flex-1 flex-col rounded-[2.25rem] border border-white/90 bg-white/70 p-2.5 shadow-[0_24px_60px_rgba(12,62,76,0.12)] backdrop-blur-xl sm:p-3"
                >
                  <div className="relative aspect-[4/3] w-full flex-1 overflow-hidden rounded-[2rem] bg-[#D6EBF0] sm:aspect-[5/4]">
                    <img
                      src="/images/projects/ocuvet-oftalmologia.webp"
                      alt="Golden retriever tranquilo durante una evaluación oftalmológica en la sala de Ocuvet frente a una lámpara de hendidura"
                      className="h-full w-full object-cover object-[56%_22%]"
                    />
                    {/* Soft subtle glass gradient vignette at bottom for chip readability */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#0E2A33]/32 via-[#0E2A33]/8 to-transparent"
                    />

                    {/* Floating Top Chip */}
                    <motion.div
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.45, delay: 0.3, ease: SPATIAL_EASE }}
                      className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full border border-white/90 bg-white/85 px-2.5 py-1 text-[0.625rem] font-semibold text-[#0E2A33] shadow-[0_8px_24px_rgba(12,62,76,0.16)] backdrop-blur-xl sm:top-4 sm:left-4 sm:px-3 sm:py-1.5 sm:text-[0.6875rem]"
                      style={FONT_MONO}
                    >
                      <span
                        className="h-2 w-2 rounded-full bg-[#10B981]"
                        aria-hidden="true"
                      />
                      <span>Bajo estrés</span>
                    </motion.div>

                    {/* Floating Bottom Glass Chip Cluster */}
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: 0.38, ease: SPATIAL_EASE }}
                      className="absolute inset-x-2.5 bottom-2.5 flex flex-wrap items-center justify-between gap-1.5 sm:inset-x-4 sm:bottom-4 sm:gap-2"
                    >
                      <span
                        className="inline-flex items-center gap-1.5 rounded-full border border-white/90 bg-white/88 px-2.5 py-1 text-[0.6rem] font-semibold text-[#0B6E7D] shadow-[0_8px_24px_rgba(12,62,76,0.18)] backdrop-blur-xl sm:px-3 sm:py-1.5 sm:text-[0.6875rem]"
                        style={FONT_MONO}
                      >
                        <ScanEye className="h-3 w-3 shrink-0 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
                        <span>Lámpara de hendidura</span>
                      </span>
                      <span
                        className="inline-flex items-center gap-1.5 rounded-full border border-white/90 bg-white/88 px-2.5 py-1 text-[0.6rem] font-semibold text-[#0E2A33] shadow-[0_8px_24px_rgba(12,62,76,0.18)] backdrop-blur-xl sm:px-3 sm:py-1.5 sm:text-[0.6875rem]"
                        style={FONT_MONO}
                      >
                        <span>Perros · Gatos · Exóticos</span>
                      </span>
                    </motion.div>
                  </div>
                </motion.figure>

                {/* Micro Bento Bottom OS Strip */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <motion.div
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.16, ease: SPATIAL_EASE }}
                    className={`${GLASS_CARD} flex items-start gap-3.5 p-4 sm:p-5`}
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-white bg-[#ECFDF5] text-[#047857] shadow-sm">
                      <Activity className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p
                        className="text-[0.65rem] font-semibold uppercase tracking-[0.12em] text-[#047857]"
                        style={FONT_MONO}
                      >
                        Consulta indolora
                      </p>
                      <p className="mt-1 text-sm font-semibold text-[#0E2A33]">
                        Tonometría sin anestesia
                      </p>
                      <p className="mt-0.5 text-xs leading-[1.45] text-[#35555F]">
                        Control rápido de presión ocular en segundos.
                      </p>
                    </div>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.22, ease: SPATIAL_EASE }}
                    className={`${GLASS_CARD} flex items-start gap-3.5 p-4 sm:p-5`}
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-white bg-[#E6F4F6] text-[#0B6E7D] shadow-sm">
                      <Stethoscope className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p
                        className="text-[0.65rem] font-semibold uppercase tracking-[0.12em] text-[#0B6E7D]"
                        style={FONT_MONO}
                      >
                        Triaje asistido
                      </p>
                      <p className="mt-1 text-sm font-semibold text-[#0E2A33]">
                        Pauta clínica al instante
                      </p>
                      <p className="mt-0.5 text-xs leading-[1.45] text-[#35555F]">
                        Distingue urgencias de hoy y citas programadas.
                      </p>
                    </div>
                  </motion.div>
                </div>
              </div>
            </div>
          </section>

          {/* 3. Interactive Ocular Urgency Triage — Spatial Glass Panel OS */}
          <section
            id="triaje"
            className="scroll-mt-24 mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-10 lg:py-16"
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.55, ease: SPATIAL_EASE }}
              className={`${GLASS_SHELL} p-5 sm:p-8 lg:p-10`}
            >
              {/* Top Spatial OS Control Bar */}
              <div className="flex flex-col justify-between gap-6 pb-7 lg:flex-row lg:items-end">
                <div className="max-w-2xl">
                  <span
                    className="inline-flex items-center gap-2 rounded-full border border-white bg-[#E6F4F6]/90 px-3 py-1 text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-[#0B6E7D]"
                    style={FONT_MONO}
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-[#0B6E7D]" aria-hidden="true" />
                    OS · 01 / Triaje ocular inmediato
                  </span>
                  <h2
                    className="mt-4 text-balance text-[1.8rem] font-semibold leading-[1.12] tracking-[-0.025em] text-[#0E2A33] sm:text-[2.3rem]"
                    style={FONT_DISPLAY}
                  >
                    ¿Qué estás notando en los ojos de tu mascota?
                  </h2>
                  <p className="mt-2.5 text-[0.95rem] leading-[1.65] text-[#35555F]">
                    Elige la especie y el signo principal para recibir prioridad visual,
                    cuidados inmediatos seguros y qué evitar antes de llegar a consulta.
                  </p>
                </div>

                {/* VisionOS Segmented Species Selector */}
                <div className="shrink-0">
                  <span
                    className="block text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-[#44656F]"
                    style={FONT_MONO}
                  >
                    Especie del paciente
                  </span>
                  <div
                    role="group"
                    aria-label="Seleccionar especie para el triaje"
                    className="mt-2 inline-flex w-full rounded-full border border-white/90 bg-[#E4F0F3]/85 p-1 shadow-inner sm:w-auto"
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
                          className={`relative flex-1 whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B6E7D] sm:flex-initial ${
                            isActive ? 'text-white' : 'text-[#2E4F59] hover:text-[#0E2A33]'
                          }`}
                        >
                          {isActive && (
                            <motion.span
                              layoutId="ocuvet-triage-species"
                              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                              className="absolute inset-0 rounded-full bg-[#0B6E7D] shadow-[0_6px_16px_rgba(11,110,125,0.28)]"
                              aria-hidden="true"
                            />
                          )}
                          <span className="relative z-10">{option.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Triage Bento Workspace */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
                {/* Left: Interactive Symptom Tile Grid */}
                <div className="min-w-0 lg:col-span-7">
                  <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
                    <span
                      className="text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-[#44656F]"
                      style={FONT_MONO}
                    >
                      Signos frecuentes
                    </span>
                    <div
                      className="flex flex-wrap items-center gap-3 text-[0.6875rem] font-medium text-[#35555F]"
                      style={FONT_MONO}
                    >
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-white bg-white/70 px-2.5 py-0.5">
                        <span className="h-2 w-2 rounded-full bg-[#DC2626]" aria-hidden="true" />
                        Hoy
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-white bg-white/70 px-2.5 py-0.5">
                        <span className="h-2 w-2 rounded-full bg-[#D97706]" aria-hidden="true" />
                        24–48h
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-white bg-white/70 px-2.5 py-0.5">
                        <span className="h-2 w-2 rounded-full bg-[#10B981]" aria-hidden="true" />
                        Programada
                      </span>
                    </div>
                  </div>

                  <div
                    role="group"
                    aria-label="Síntomas oculares frecuentes"
                    className="grid grid-cols-1 gap-3.5 sm:grid-cols-2"
                  >
                    {SYMPTOMS.map((symptom) => {
                      const Icon = getSymptomIcon(symptom.id);
                      const isSelected = selectedSymptomId === symptom.id;
                      const tier = PRIORITY_STYLES[symptom.priority];

                      return (
                        <button
                          key={symptom.id}
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() => handleSelectSymptom(symptom.id)}
                          className={`group flex min-w-0 flex-col justify-between rounded-3xl border p-4 text-left backdrop-blur-md transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B6E7D] sm:p-5 ${
                            isSelected
                              ? tier.selectedCardClass
                              : 'border-white/85 bg-white/65 shadow-[0_8px_24px_rgba(12,62,76,0.05)] hover:-translate-y-0.5 hover:border-white hover:bg-white/90 hover:shadow-[0_14px_30px_rgba(12,62,76,0.09)]'
                          }`}
                        >
                          <div className="flex w-full items-start justify-between gap-3">
                            <span
                              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border transition-colors ${
                                isSelected
                                  ? tier.selectedIconClass
                                  : 'border-white bg-[#EAF4F7]/90 text-[#0B6E7D] group-hover:bg-white'
                              }`}
                            >
                              <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                            </span>
                            <div className="flex items-center gap-2">
                              <span
                                className="rounded-full border border-white/90 bg-white/80 px-2 py-0.5 text-[0.65rem] font-medium text-[#44656F]"
                                style={FONT_MONO}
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
                              className="block text-[0.98rem] font-semibold leading-[1.28] text-[#0E2A33]"
                              style={FONT_DISPLAY}
                            >
                              {symptom.label}
                            </span>
                            <span className="mt-1.5 block text-xs leading-[1.5] text-[#44656F]">
                              {symptom.shortHint}
                            </span>
                          </div>

                          <div className="mt-4 flex items-center justify-between gap-2 pt-2">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.65rem] font-semibold ${
                                isSelected
                                  ? tier.badgeClass
                                  : 'border border-white bg-[#EFF6F8] text-[#35555F]'
                              }`}
                              style={FONT_MONO}
                            >
                              {symptom.windowLabel}
                            </span>
                            {isSelected && (
                              <span
                                className={`text-[0.65rem] font-semibold uppercase tracking-[0.08em] ${tier.activeTextClass}`}
                                style={FONT_MONO}
                              >
                                Activo
                              </span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <p className="mt-4 flex items-start gap-2.5 rounded-2xl border border-white/90 bg-white/60 px-4 py-3 text-xs leading-[1.55] text-[#35555F] backdrop-blur-md">
                    <Stethoscope
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#0B6E7D]"
                      aria-hidden="true"
                    />
                    <span>
                      Esta guía orienta la urgencia inicial y no reemplaza la biomicroscopía
                      ni el examen presencial con un médico veterinario oftalmólogo.
                    </span>
                  </p>
                </div>

                {/* Right: Spatial Clinical Preparation Panel */}
                <div className="min-w-0 lg:sticky lg:top-24 lg:col-span-5">
                  <AnimatePresence mode="wait">
                    <motion.article
                      key={`${activeSymptom.id}-${triageSpecies}`}
                      aria-live="polite"
                      initial={{ opacity: 0, y: 8, scale: 0.99 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -6, scale: 0.99 }}
                      transition={{ duration: 0.22, ease: SPATIAL_EASE }}
                      className={`overflow-hidden rounded-3xl border backdrop-blur-xl ${activePriorityStyle.panelClass}`}
                    >
                      <div
                        className={`h-1.5 w-full bg-gradient-to-r ${activePriorityStyle.accentLineClass}`}
                        aria-hidden="true"
                      />
                      <div className="p-5 sm:p-6">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span
                            className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[0.6875rem] font-semibold uppercase tracking-[0.06em] ${activePriorityStyle.badgeClass}`}
                            style={FONT_MONO}
                          >
                            <span
                              className={`h-2 w-2 rounded-full ${activePriorityStyle.dotClass}`}
                              aria-hidden="true"
                            />
                            {activePriorityStyle.badgeLabel}
                          </span>
                          <span
                            className="rounded-full border border-white bg-white/80 px-2.5 py-1 text-[0.65rem] font-medium text-[#35555F]"
                            style={FONT_MONO}
                          >
                            {activeSpeciesLabel} · {activeSymptom.code}
                          </span>
                        </div>

                        <div className="mt-5 flex items-start gap-3.5">
                          <span
                            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border ${activePriorityStyle.selectedIconClass}`}
                          >
                            <ActiveSymptomIcon className="h-5 w-5" aria-hidden="true" />
                          </span>
                          <div className="min-w-0">
                            <h3
                              className="text-[1.22rem] font-semibold leading-[1.2] tracking-[-0.02em] text-[#0E2A33]"
                              style={FONT_DISPLAY}
                            >
                              {activeSymptom.label}
                            </h3>
                            <p className="mt-1 text-xs font-medium text-[#44656F]">
                              Ventana sugerida: {activeSymptom.windowLabel}
                            </p>
                          </div>
                        </div>

                        <p className="mt-4 text-sm leading-[1.65] text-[#284750]">
                          {activeSymptom.clinicalSummary}
                        </p>

                        <div className="mt-4 rounded-2xl border border-white/90 bg-white/75 px-4 py-3 text-xs leading-[1.6] text-[#284750]">
                          <span className="font-semibold text-[#0E2A33]">
                            Nota para {activeSpeciesLabel.toLowerCase()}:{' '}
                          </span>
                          {activeSymptom.speciesNote[triageSpecies]}
                        </div>

                        {/* Clinical Preparation Checklist Sub-Tiles */}
                        <div className="mt-5 grid grid-cols-1 gap-3">
                          <div className="rounded-2xl border border-[#6EE7B7]/60 bg-[#ECFDF5]/65 p-4">
                            <h4
                              className="flex items-center gap-1.5 text-[0.6875rem] font-semibold uppercase tracking-[0.11em] text-[#047857]"
                              style={FONT_MONO}
                            >
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              Qué hacer ahora
                            </h4>
                            <ul className="mt-2.5 space-y-2">
                              {activeSymptom.doList.map((item) => (
                                <li
                                  key={item}
                                  className="flex items-start gap-2.5 text-[0.83rem] leading-[1.5] text-[#0E3A2F]"
                                >
                                  <span
                                    className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#10B981]"
                                    aria-hidden="true"
                                  />
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div className="rounded-2xl border border-[#FCD34D]/65 bg-[#FFFBEB]/70 p-4">
                            <h4
                              className="flex items-center gap-1.5 text-[0.6875rem] font-semibold uppercase tracking-[0.11em] text-[#92400E]"
                              style={FONT_MONO}
                            >
                              <Ban className="h-3.5 w-3.5" aria-hidden="true" />
                              Qué evitar
                            </h4>
                            <ul className="mt-2.5 space-y-2">
                              {activeSymptom.avoidList.map((item) => (
                                <li
                                  key={item}
                                  className="flex items-start gap-2.5 text-[0.83rem] leading-[1.5] text-[#5C300E]"
                                >
                                  <span
                                    className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D97706]"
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
                          className={`mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-3.5 text-sm font-semibold text-white transition-all hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 ${activePriorityStyle.actionButtonClass}`}
                        >
                          <span>Prellenar solicitud con este síntoma</span>
                          <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
                        </button>

                        {triageJustTransferred && (
                          <p className="mt-3 flex items-center justify-center gap-1.5 text-xs font-semibold text-[#047857]">
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Síntoma y especie transferidos al formulario.</span>
                          </p>
                        )}
                      </div>
                    </motion.article>
                  </AnimatePresence>
                </div>
              </div>
            </motion.div>
          </section>

          {/* 4. Frosted Bento Accordion — Microsurgery & Diagnostics */}
          <section
            id="procedimientos"
            className="scroll-mt-24 mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-10 lg:py-16"
          >
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
              {/* Left Sticky Bento Intro Card */}
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.5, ease: SPATIAL_EASE }}
                className="flex min-w-0 flex-col gap-4 lg:sticky lg:top-24 lg:col-span-4"
              >
                <div className={`${GLASS_SHELL} p-6 sm:p-7`}>
                  <span
                    className="inline-flex items-center gap-2 rounded-full border border-white bg-[#E6F4F6]/90 px-3 py-1 text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-[#0B6E7D]"
                    style={FONT_MONO}
                  >
                    OS · 02 / Procedimientos
                  </span>
                  <h2
                    className="mt-4 text-balance text-[1.75rem] font-semibold leading-[1.12] tracking-[-0.025em] text-[#0E2A33] sm:text-[2.15rem]"
                    style={FONT_DISPLAY}
                  >
                    Microcirugía y diagnóstico explicados con claridad
                  </h2>
                  <p className="mt-3.5 text-[0.93rem] leading-[1.68] text-[#35555F]">
                    Cada protocolo prioriza el alivio del dolor y el cuidado de la
                    visión. Despliega cualquier módulo para revisar duración estimada,
                    tipo de manejo y recuperación en casa.
                  </p>

                  <div className="mt-5 flex items-center justify-between rounded-2xl border border-white/90 bg-white/70 px-4 py-3">
                    <span
                      className="text-[0.6875rem] font-semibold uppercase tracking-[0.1em] text-[#44656F]"
                      style={FONT_MONO}
                    >
                      Protocolos activos
                    </span>
                    <span
                      className="rounded-full bg-[#0B6E7D] px-2.5 py-0.5 text-[0.7rem] font-semibold text-white"
                      style={FONT_MONO}
                    >
                      05 módulos
                    </span>
                  </div>
                </div>

                <div className="rounded-3xl border border-[#6EE7B7]/65 bg-gradient-to-br from-[#ECFDF5]/85 to-white/75 p-5 shadow-[0_14px_34px_rgba(16,185,129,0.08)] backdrop-blur-xl">
                  <p
                    className="flex items-center gap-2 text-[0.6875rem] font-semibold uppercase tracking-[0.11em] text-[#047857]"
                    style={FONT_MONO}
                  >
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    Enfoque conservador primero
                  </p>
                  <p className="mt-2 text-xs leading-[1.62] text-[#1F4A3D]">
                    Solo recomendamos intervención quirúrgica cuando la biomicroscopía
                    confirma un beneficio real para el confort y la visión de tu mascota.
                  </p>
                </div>
              </motion.div>

              {/* Right Frosted Bento Accordion Cards */}
              <div className="flex min-w-0 flex-col gap-3.5 lg:col-span-8">
                {PROCEDURE_MODULES.map((module, index) => {
                  const isOpen = openProcedureId === module.id;
                  const panelId = `procedure-panel-${module.id}`;
                  const buttonId = `procedure-btn-${module.id}`;

                  return (
                    <motion.div
                      key={module.id}
                      initial={{ opacity: 0, y: 14 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 'some' }}
                      transition={{
                        duration: 0.42,
                        delay: index * 0.04,
                        ease: SPATIAL_EASE,
                      }}
                      className={`overflow-hidden rounded-3xl border backdrop-blur-xl transition-all duration-200 ${
                        isOpen
                          ? 'border-[#0B6E7D]/30 bg-white/88 shadow-[0_20px_50px_rgba(11,110,125,0.12)]'
                          : 'border-white/85 bg-white/70 shadow-[0_12px_32px_rgba(12,62,76,0.06)] hover:bg-white/85'
                      }`}
                    >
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
                          className="flex w-full items-start justify-between gap-4 p-5 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#0B6E7D] sm:p-6"
                        >
                          <div className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:items-start sm:gap-4">
                            <span
                              className={`inline-flex w-fit shrink-0 items-center rounded-full border px-2.5 py-1 text-[0.6875rem] font-semibold tracking-[0.06em] transition-colors ${
                                isOpen
                                  ? 'border-[#0B6E7D] bg-[#0B6E7D] text-white'
                                  : 'border-white bg-[#E6F4F6] text-[#0B6E7D]'
                              }`}
                              style={FONT_MONO}
                            >
                              {module.code}
                            </span>
                            <div className="min-w-0">
                              <span
                                className="block text-[1.1rem] font-semibold leading-[1.25] tracking-[-0.015em] text-[#0E2A33] sm:text-[1.22rem]"
                                style={FONT_DISPLAY}
                              >
                                {module.title}
                              </span>
                              <span className="mt-1.5 block text-sm leading-[1.55] text-[#44656F]">
                                {module.summary}
                              </span>
                            </div>
                          </div>

                          <span
                            className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-all ${
                              isOpen
                                ? 'border-[#0B6E7D] bg-[#0B6E7D] text-white shadow-sm'
                                : 'border-white bg-[#EAF4F7] text-[#0B6E7D]'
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

                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            id={panelId}
                            role="region"
                            aria-labelledby={buttonId}
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.28, ease: SPATIAL_EASE }}
                            className="overflow-hidden"
                          >
                            <div className="border-t border-[#0B6E7D]/10 px-5 pt-5 pb-6 sm:px-6">
                              <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
                                <div className="rounded-2xl border border-white/90 bg-[#F2F8FA]/80 p-4 sm:p-5 md:col-span-7">
                                  <p
                                    className="text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-[#0B6E7D]"
                                    style={FONT_MONO}
                                  >
                                    Propósito clínico
                                  </p>
                                  <p className="mt-2 text-sm leading-[1.68] text-[#284750]">
                                    {module.purpose}
                                  </p>

                                  <div className="mt-4">
                                    <p
                                      className="text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-[#44656F]"
                                      style={FONT_MONO}
                                    >
                                      Indicaciones habituales
                                    </p>
                                    <ul className="mt-2.5 flex flex-wrap gap-2">
                                      {module.indications.map((indication) => (
                                        <li
                                          key={indication}
                                          className="rounded-full border border-white bg-white/85 px-3 py-1 text-xs font-medium text-[#1F404A] shadow-xs"
                                        >
                                          {indication}
                                        </li>
                                      ))}
                                    </ul>
                                  </div>
                                </div>

                                <div className="flex flex-col justify-between gap-4 rounded-2xl border border-white/90 bg-white/75 p-4 sm:p-5 md:col-span-5">
                                  <div className="space-y-4">
                                    <div>
                                      <p
                                        className="flex items-center gap-1.5 text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-[#0B6E7D]"
                                        style={FONT_MONO}
                                      >
                                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                                        Duración estimada
                                      </p>
                                      <p className="mt-1 text-sm font-semibold text-[#0E2A33]">
                                        {module.duration}
                                      </p>
                                      <p className="mt-0.5 text-xs leading-[1.5] text-[#44656F]">
                                        {module.anesthesia}
                                      </p>
                                    </div>

                                    <div>
                                      <p
                                        className="text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-[#047857]"
                                        style={FONT_MONO}
                                      >
                                        Recuperación
                                      </p>
                                      <p className="mt-1 text-xs leading-[1.6] text-[#2E4F59]">
                                        {module.recovery}
                                      </p>
                                    </div>
                                  </div>

                                  <button
                                    type="button"
                                    onClick={() => handlePrefillFromProcedure(module)}
                                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0B6E7D] px-4 py-2.5 text-xs font-semibold text-white shadow-[0_8px_20px_rgba(11,110,125,0.22)] transition-all hover:bg-[#085865]"
                                  >
                                    <span>Consultar por este módulo</span>
                                    <ArrowDownRight className="h-3.5 w-3.5" aria-hidden="true" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* 5. Species-Based Evaluation Form & Receipt Card */}
          <section
            id="evaluacion"
            className="scroll-mt-24 mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-10 lg:py-16"
          >
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.5, ease: SPATIAL_EASE }}
              className="max-w-2xl"
            >
              <span
                className="inline-flex items-center gap-2 rounded-full border border-white bg-white/80 px-3 py-1 text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-[#0B6E7D] shadow-xs backdrop-blur-md"
                style={FONT_MONO}
              >
                OS · 03 / Solicitud de evaluación
              </span>
              <h2
                className="mt-4 text-balance text-[1.85rem] font-semibold leading-[1.12] tracking-[-0.025em] text-[#0E2A33] sm:text-[2.35rem]"
                style={FONT_DISPLAY}
              >
                Prepara tu cita oftalmológica
              </h2>
              <p className="mt-2.5 text-[0.96rem] leading-[1.65] text-[#35555F]">
                Completa los datos básicos del paciente para emitir tu ficha de
                confirmación y la lista de preparación previa. Si llegaste desde el
                triaje, el motivo se carga al instante.
              </p>
            </motion.div>

            <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
              {/* Form Glass Panel */}
              <div className="min-w-0 lg:col-span-7">
                <AnimatePresence>
                  {prefillSourceLabel && (
                    <motion.div
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.2, ease: SPATIAL_EASE }}
                      className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#0B6E7D]/25 bg-white/85 px-4 py-3 text-xs text-[#0B6E7D] shadow-sm backdrop-blur-xl"
                    >
                      <span className="flex min-w-0 items-center gap-2 font-semibold">
                        <FileText className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span className="break-words">Cargado desde: {prefillSourceLabel}</span>
                      </span>
                      <button
                        type="button"
                        onClick={handleClearPrefill}
                        className="shrink-0 rounded-full border border-[#0B6E7D]/25 bg-[#EAF4F7] px-3 py-1 font-semibold text-[#0B6E7D] transition-colors hover:bg-[#D6EBF0]"
                      >
                        Limpiar
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>

                <form
                  onSubmit={handleSubmit}
                  noValidate
                  className={`${GLASS_SHELL} p-5 sm:p-8`}
                >
                  <fieldset>
                    <legend
                      className="text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-[#0B6E7D]"
                      style={FONT_MONO}
                    >
                      Especie de la mascota
                    </legend>
                    <div className="mt-2.5 grid grid-cols-3 gap-1.5 rounded-full border border-white/90 bg-[#E4F0F3]/85 p-1 shadow-inner">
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
                            className={`relative rounded-full px-3 py-2.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B6E7D] sm:text-sm ${
                              isSelected
                                ? 'text-white'
                                : 'text-[#2E4F59] hover:text-[#0E2A33]'
                            }`}
                          >
                            {isSelected && (
                              <motion.span
                                layoutId="ocuvet-form-species"
                                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                                className="absolute inset-0 rounded-full bg-[#0B6E7D] shadow-[0_6px_16px_rgba(11,110,125,0.28)]"
                                aria-hidden="true"
                              />
                            )}
                            <span className="relative z-10">{option.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>

                  <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="ocuvet-pet-name"
                        className="block text-xs font-semibold text-[#0E2A33]"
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
                        className={`mt-1.5 w-full rounded-2xl border bg-white/85 px-4 py-3 text-sm text-[#0E2A33] placeholder:text-[#66858F] shadow-xs transition-all focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-[#0B6E7D] ${
                          formErrors.petName
                            ? 'border-[#DC2626] ring-2 ring-[#DC2626]/10'
                            : 'border-[#0B6E7D]/15 focus:border-[#0B6E7D]'
                        }`}
                      />
                      {formErrors.petName && (
                        <p id="err-pet-name" className="mt-1.5 text-xs font-medium text-[#B91C1C]">
                          {formErrors.petName}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="ocuvet-guardian-name"
                        className="block text-xs font-semibold text-[#0E2A33]"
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
                        className={`mt-1.5 w-full rounded-2xl border bg-white/85 px-4 py-3 text-sm text-[#0E2A33] placeholder:text-[#66858F] shadow-xs transition-all focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-[#0B6E7D] ${
                          formErrors.guardianName
                            ? 'border-[#DC2626] ring-2 ring-[#DC2626]/10'
                            : 'border-[#0B6E7D]/15 focus:border-[#0B6E7D]'
                        }`}
                      />
                      {formErrors.guardianName && (
                        <p
                          id="err-guardian-name"
                          className="mt-1.5 text-xs font-medium text-[#B91C1C]"
                        >
                          {formErrors.guardianName}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="mt-4">
                    <label
                      htmlFor="ocuvet-phone"
                      className="block text-xs font-semibold text-[#0E2A33]"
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
                      className={`mt-1.5 w-full rounded-2xl border bg-white/85 px-4 py-3 text-sm text-[#0E2A33] placeholder:text-[#66858F] shadow-xs transition-all focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-[#0B6E7D] ${
                        formErrors.phone
                          ? 'border-[#DC2626] ring-2 ring-[#DC2626]/10'
                          : 'border-[#0B6E7D]/15 focus:border-[#0B6E7D]'
                      }`}
                    />
                    {formErrors.phone && (
                      <p id="err-phone" className="mt-1.5 text-xs font-medium text-[#B91C1C]">
                        {formErrors.phone}
                      </p>
                    )}
                  </div>

                  <fieldset className="mt-6">
                    <legend className="block text-xs font-semibold text-[#0E2A33]">
                      Modalidad de atención
                    </legend>
                    <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                      {MODALITY_OPTIONS.map((option) => {
                        const isSelected = modality === option.id;
                        const dotColor =
                          option.accent === 'amber'
                            ? 'bg-[#D97706]'
                            : option.accent === 'teal'
                              ? 'bg-[#0B6E7D]'
                              : 'bg-[#10B981]';
                        const activeStyle =
                          option.accent === 'amber'
                            ? 'border-[#D97706]/55 bg-[#FFFBEB]/90 ring-2 ring-[#D97706]/15'
                            : option.accent === 'teal'
                              ? 'border-[#0B6E7D]/55 bg-[#E6F4F6]/90 ring-2 ring-[#0B6E7D]/15'
                              : 'border-[#10B981]/55 bg-[#ECFDF5]/90 ring-2 ring-[#10B981]/15';

                        return (
                          <button
                            key={option.id}
                            type="button"
                            aria-pressed={isSelected}
                            onClick={() => {
                              setModality(option.id);
                              setSubmitted(null);
                            }}
                            className={`flex flex-col items-start rounded-2xl border p-3.5 text-left transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B6E7D] ${
                              isSelected
                                ? activeStyle
                                : 'border-white/90 bg-white/70 hover:bg-white/95'
                            }`}
                          >
                            <span className="flex items-center gap-2">
                              <span
                                className={`h-2.5 w-2.5 shrink-0 rounded-full ${dotColor}`}
                                aria-hidden="true"
                              />
                              <span className="text-xs font-semibold text-[#0E2A33]">
                                {option.label}
                              </span>
                            </span>
                            <span className="mt-1.5 text-[0.74rem] leading-[1.45] text-[#44656F]">
                              {option.description}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>

                  <AnimatePresence initial={false}>
                    {modality === 'derivacion' && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.22, ease: SPATIAL_EASE }}
                        className="overflow-hidden"
                      >
                        <div className="pt-5">
                          <label
                            htmlFor="ocuvet-referring-vet"
                            className="block text-xs font-semibold text-[#0E2A33]"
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
                            className="mt-1.5 w-full rounded-2xl border border-[#0B6E7D]/15 bg-white/85 px-4 py-3 text-sm text-[#0E2A33] placeholder:text-[#66858F] shadow-xs focus:border-[#0B6E7D] focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-[#0B6E7D]"
                          />
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div className="mt-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label
                        htmlFor="ocuvet-symptom-summary"
                        className="block text-xs font-semibold text-[#0E2A33]"
                      >
                        Resumen de síntomas o motivo de consulta
                      </label>
                      <button
                        type="button"
                        onClick={() => scrollToSection('triaje')}
                        className="rounded-full bg-[#E6F4F6] px-3 py-1 text-[0.72rem] font-semibold text-[#0B6E7D] transition-colors hover:bg-[#D6EBF0]"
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
                      className={`mt-1.5 w-full resize-y rounded-2xl border bg-white/85 px-4 py-3 text-sm leading-[1.55] text-[#0E2A33] placeholder:text-[#66858F] shadow-xs transition-all focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-[#0B6E7D] ${
                        formErrors.symptomSummary
                          ? 'border-[#DC2626] ring-2 ring-[#DC2626]/10'
                          : 'border-[#0B6E7D]/15 focus:border-[#0B6E7D]'
                      }`}
                    />
                    {formErrors.symptomSummary && (
                      <p
                        id="err-symptom-summary"
                        className="mt-1.5 text-xs font-medium text-[#B91C1C]"
                      >
                        {formErrors.symptomSummary}
                      </p>
                    )}
                  </div>

                  <div className="mt-6 flex flex-col gap-3 border-t border-[#0B6E7D]/10 pt-5 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-xs leading-[1.5] text-[#44656F]">
                      Demostración interactiva: no se envían datos fuera de esta página.
                    </p>
                    <button
                      type="submit"
                      className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#0B6E7D] px-6 py-3.5 text-sm font-semibold text-white shadow-[0_12px_28px_rgba(11,110,125,0.26)] transition-all hover:-translate-y-0.5 hover:bg-[#085865] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B6E7D]"
                    >
                      <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
                      <span>Generar resumen de cita</span>
                    </button>
                  </div>
                </form>
              </div>

              {/* Right Confirmation Receipt Glass Card */}
              <aside className="min-w-0 lg:sticky lg:top-24 lg:col-span-5" aria-live="polite">
                <div className="overflow-hidden rounded-[2rem] border border-white/90 bg-white/82 shadow-[0_24px_60px_rgba(12,62,76,0.12)] backdrop-blur-xl">
                  <div
                    className={`h-1.5 w-full bg-gradient-to-r ${
                      effectiveModality === 'prioridad'
                        ? 'from-[#D97706] via-[#F59E0B] to-[#DC2626]'
                        : effectiveModality === 'derivacion'
                          ? 'from-[#0B6E7D] via-[#0EA5A8] to-[#10B981]'
                          : 'from-[#10B981] via-[#14B8A6] to-[#0B6E7D]'
                    }`}
                    aria-hidden="true"
                  />

                  <div className="border-b border-dashed border-[#0B6E7D]/18 bg-gradient-to-r from-[#EAF4F7]/80 to-white/80 px-5 py-4 sm:px-6">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className="inline-flex items-center gap-2 text-[0.6875rem] font-semibold uppercase tracking-[0.11em] text-[#0B6E7D]"
                        style={FONT_MONO}
                      >
                        <span
                          className={`h-2 w-2 rounded-full ${
                            submitted ? 'bg-[#10B981]' : 'bg-[#0B6E7D]/55'
                          }`}
                          aria-hidden="true"
                        />
                        {submitted ? 'Comprobante de solicitud' : 'Vista previa de ficha'}
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[0.6875rem] font-semibold ${
                          submitted
                            ? 'border-[#6EE7B7]/85 bg-[#ECFDF5] text-[#047857]'
                            : 'border-white bg-white/90 text-[#35555F]'
                        }`}
                        style={FONT_MONO}
                      >
                        {submitted ? submitted.reference : 'BORRADOR'}
                      </span>
                    </div>
                  </div>

                  <div className="p-5 sm:p-6">
                    <AnimatePresence>
                      {submitted && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.97 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.97 }}
                          transition={{ duration: 0.25, ease: SPATIAL_EASE }}
                          className="mb-5 flex items-start gap-2.5 rounded-2xl border border-[#6EE7B7]/75 bg-[#ECFDF5]/85 px-4 py-3 text-xs leading-[1.55] text-[#065F46]"
                        >
                          <CheckCircle2
                            className="mt-0.5 h-4 w-4 shrink-0 text-[#10B981]"
                            aria-hidden="true"
                          />
                          <span>
                            Ficha generada correctamente. Revisa los datos y marca tu
                            lista previa antes de acudir a tu evaluación en Miraflores.
                          </span>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <dl className="divide-y divide-[#0B6E7D]/10 text-sm">
                      <div className="flex justify-between gap-4 py-2.5">
                        <dt className="text-[#44656F]">Paciente</dt>
                        <dd className="text-right font-semibold text-[#0E2A33]">
                          {(submitted?.petName ?? petName.trim()) || 'Sin indicar'} ·{' '}
                          {formSpeciesLabel}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-4 py-2.5">
                        <dt className="text-[#44656F]">Tutor</dt>
                        <dd className="text-right font-medium text-[#0E2A33]">
                          {(submitted?.guardianName ?? guardianName.trim()) || 'Sin indicar'}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-4 py-2.5">
                        <dt className="text-[#44656F]">Contacto</dt>
                        <dd
                          className="text-right text-xs font-medium text-[#0E2A33]"
                          style={FONT_MONO}
                        >
                          {(submitted?.phone ?? phone.trim()) || '—'}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-4 py-2.5">
                        <dt className="text-[#44656F]">Modalidad</dt>
                        <dd className="text-right">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                              effectiveModality === 'prioridad'
                                ? 'bg-[#FFFBEB] text-[#92400E]'
                                : effectiveModality === 'derivacion'
                                  ? 'bg-[#E6F4F6] text-[#0B6E7D]'
                                  : 'bg-[#ECFDF5] text-[#047857]'
                            }`}
                          >
                            <span
                              className={`h-2 w-2 rounded-full ${
                                effectiveModality === 'prioridad'
                                  ? 'bg-[#D97706]'
                                  : effectiveModality === 'derivacion'
                                    ? 'bg-[#0B6E7D]'
                                    : 'bg-[#10B981]'
                              }`}
                              aria-hidden="true"
                            />
                            {formModalityObj.label}
                          </span>
                        </dd>
                      </div>
                      {(submitted?.referringVet ||
                        (modality === 'derivacion' && referringVet.trim())) && (
                        <div className="flex justify-between gap-4 py-2.5">
                          <dt className="text-[#44656F]">Referente</dt>
                          <dd className="text-right font-medium text-[#0E2A33]">
                            {submitted?.referringVet || referringVet.trim()}
                          </dd>
                        </div>
                      )}
                      {priorityContext && (
                        <div className="flex justify-between gap-4 py-2.5">
                          <dt className="text-[#44656F]">Triaje asociado</dt>
                          <dd
                            className={`rounded-full border px-2.5 py-0.5 text-right text-[0.65rem] font-semibold uppercase tracking-[0.05em] ${PRIORITY_STYLES[priorityContext].badgeClass}`}
                            style={FONT_MONO}
                          >
                            {PRIORITY_STYLES[priorityContext].badgeLabel}
                          </dd>
                        </div>
                      )}
                    </dl>

                    {(submitted?.symptomSummary || symptomSummary.trim()) && (
                      <div className="mt-4 rounded-2xl border border-white/90 bg-[#F2F8FA]/85 p-3.5">
                        <p
                          className="text-[0.65rem] font-semibold uppercase tracking-[0.12em] text-[#44656F]"
                          style={FONT_MONO}
                        >
                          Motivo registrado
                        </p>
                        <p className="mt-1.5 break-words text-xs leading-[1.6] text-[#284750]">
                          {submitted?.symptomSummary || symptomSummary.trim()}
                        </p>
                      </div>
                    )}

                    {/* Pre-Visit Checklist */}
                    <div className="mt-5 border-t border-dashed border-[#0B6E7D]/18 pt-5">
                      <div className="flex items-center justify-between gap-2">
                        <p
                          className="text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-[#0B6E7D]"
                          style={FONT_MONO}
                        >
                          Lista previa a la visita
                        </p>
                        <span
                          className="rounded-full bg-[#EAF4F7] px-2.5 py-0.5 text-[0.65rem] font-semibold text-[#0B6E7D]"
                          style={FONT_MONO}
                        >
                          {checkedCount}/{checklistItems.length} listos
                        </span>
                      </div>

                      <ul className="mt-3 space-y-2">
                        {checklistItems.map((item, idx) => {
                          const isChecked = Boolean(checkedChecklist[idx]);
                          return (
                            <li key={item}>
                              <button
                                type="button"
                                aria-pressed={isChecked}
                                onClick={() => handleToggleChecklist(idx)}
                                className={`flex w-full items-start gap-2.5 rounded-2xl border p-2.5 text-left text-xs leading-[1.5] transition-all ${
                                  isChecked
                                    ? 'border-[#6EE7B7]/60 bg-[#ECFDF5]/70 text-[#065F46]'
                                    : 'border-white/90 bg-white/65 text-[#2E4F59] hover:bg-white'
                                }`}
                              >
                                <span
                                  className={`mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full border transition-colors ${
                                    isChecked
                                      ? 'border-[#10B981] bg-[#10B981] text-white'
                                      : 'border-[#0B6E7D]/30 bg-white'
                                  }`}
                                >
                                  {isChecked && <Check className="h-3 w-3" aria-hidden="true" />}
                                </span>
                                <span className={isChecked ? 'line-through opacity-75' : ''}>
                                  {item}
                                </span>
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    </div>

                    {submitted && (
                      <div className="mt-5 flex flex-col gap-2.5 border-t border-[#0B6E7D]/10 pt-5 sm:flex-row">
                        <button
                          type="button"
                          onClick={() => void handleCopySummary()}
                          className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#0B6E7D] px-4 py-3 text-xs font-semibold text-white shadow-[0_10px_24px_rgba(11,110,125,0.24)] transition-all hover:bg-[#085865]"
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
                          className="inline-flex items-center justify-center rounded-full border border-[#0B6E7D]/20 bg-white/85 px-4 py-3 text-xs font-semibold text-[#0B6E7D] transition-colors hover:bg-[#EAF4F7]"
                        >
                          Editar datos
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </aside>
            </div>
          </section>
        </main>

        {/* 6. Soft Slate-Teal Rounded Footer (pb-24 clearance for ShowcaseFloatingBar) */}
        <footer
          id="sede"
          className="relative z-10 scroll-mt-24 px-3 pt-8 pb-24 sm:px-6 lg:px-10"
        >
          <div className="mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-[#0E2A33] p-7 text-[#EAF4F7] shadow-[0_24px_65px_rgba(12,62,76,0.2)] sm:rounded-[2.5rem] sm:p-10 lg:p-12">
            <div className="grid grid-cols-1 gap-10 border-b border-white/12 pb-10 md:grid-cols-12">
              <div className="min-w-0 md:col-span-5">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/10 text-[#A7E6EE]">
                    <OcuvetLensMark className="h-6 w-6" />
                  </span>
                  <div className="leading-none">
                    <span
                      className="block text-lg font-semibold tracking-[-0.025em] text-white"
                      style={FONT_DISPLAY}
                    >
                      Ocuvet Oftalmología
                    </span>
                    <span
                      className="mt-1 block text-[0.625rem] uppercase tracking-[0.14em] text-[#9BC4CE]"
                      style={FONT_MONO}
                    >
                      Servicio Veterinario Especializado
                    </span>
                  </div>
                </div>

                <p className="mt-4 max-w-sm text-sm leading-[1.65] text-[#C6E0E7]">
                  Diagnóstico ocular de precisión, microcirugía corneal, párpados y
                  atención por derivación para perros, gatos y mascotas exóticas.
                </p>

                <p className="mt-5 inline-flex items-start gap-2 rounded-2xl border border-white/15 bg-white/8 px-3.5 py-2.5 text-xs font-medium leading-[1.5] text-[#E2F1F5]">
                  <AlertCircle
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FBBF24]"
                    aria-hidden="true"
                  />
                  <span>Orientación referencial — no reemplaza evaluación presencial</span>
                </p>
              </div>

              <div className="min-w-0 md:col-span-4">
                <p
                  className="text-[0.6875rem] font-semibold uppercase tracking-[0.14em] text-[#6EE7B7]"
                  style={FONT_MONO}
                >
                  Ubicación y atención
                </p>
                <ul className="mt-4 space-y-3 text-sm text-[#D6EBF0]">
                  <li className="flex items-start gap-2.5">
                    <MapPin
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#6EE7B7]"
                      aria-hidden="true"
                    />
                    <span>Miraflores, Lima · Atención previa cita en sala tranquila</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Clock
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#6EE7B7]"
                      aria-hidden="true"
                    />
                    <span>Horario referencial: Lun–Vie 9:00–19:00 · Sáb 9:00–14:00</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <PhoneCall
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#6EE7B7]"
                      aria-hidden="true"
                    />
                    <span>
                      Prioridad ocular y derivaciones clínicas con coordinación directa
                    </span>
                  </li>
                </ul>
              </div>

              <div className="min-w-0 md:col-span-3">
                <p
                  className="text-[0.6875rem] font-semibold uppercase tracking-[0.14em] text-[#6EE7B7]"
                  style={FONT_MONO}
                >
                  Secciones
                </p>
                <ul className="mt-4 space-y-2.5 text-sm">
                  <li>
                    <button
                      type="button"
                      onClick={() => scrollToSection('triaje')}
                      className="text-[#D6EBF0] transition-colors hover:text-white hover:underline underline-offset-4"
                    >
                      Triaje ocular inmediato
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => scrollToSection('procedimientos')}
                      className="text-[#D6EBF0] transition-colors hover:text-white hover:underline underline-offset-4"
                    >
                      Módulos de procedimientos
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => scrollToSection('evaluacion')}
                      className="text-[#D6EBF0] transition-colors hover:text-white hover:underline underline-offset-4"
                    >
                      Solicitud de evaluación
                    </button>
                  </li>
                </ul>
              </div>
            </div>

            <div className="mt-6 flex flex-col justify-between gap-2 text-xs text-[#9BC4CE] sm:flex-row sm:items-center">
              <p>Concepto de rediseño funcional — Caso de estudio de portafolio</p>
              <p className="uppercase tracking-[0.12em]" style={FONT_MONO}>
                Ocuvet · Miraflores, Lima
              </p>
            </div>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}

export default OcuvetOftalmologiaSite;
