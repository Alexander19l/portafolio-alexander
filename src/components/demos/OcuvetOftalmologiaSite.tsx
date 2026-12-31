'use client';

import { useState, type FormEvent } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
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
  Minus,
  PhoneCall,
  Plus,
  ScanEye,
  ShieldAlert,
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
type FaqId = 'llevar' | 'ayuno' | 'gotas' | 'duracion';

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
}

interface SpeciesRoomDetail {
  id: SpeciesId;
  index: string;
  title: string;
  subtitle: string;
  handling: string;
  lighting: string;
  pacing: string;
  transportTip: string;
  ctaLabel: string;
}

interface FaqItem {
  id: FaqId;
  code: string;
  question: string;
  answer: string;
}

interface ReferralStep {
  code: string;
  title: string;
  description: string;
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
  topRuleClass: string;
  panelBorderClass: string;
  badgeClass: string;
  dotClass: string;
  selectedRowClass: string;
  actionButtonClass: string;
  activeTextClass: string;
}

const FONT_DISPLAY = { fontFamily: 'var(--font-newsreader), Georgia, serif' };
const FONT_BODY = { fontFamily: 'var(--font-dm-sans), sans-serif' };
const FONT_MONO = { fontFamily: 'var(--font-mono), monospace' };

const EDITORIAL_EASE = [0.22, 1, 0.36, 1] as const;

const NAV_LINKS = [
  { id: 'triaje', label: 'Triaje' },
  { id: 'procedimientos', label: 'Procedimientos' },
  { id: 'especies', label: 'Especies' },
  { id: 'derivaciones', label: 'Derivaciones' },
  { id: 'evaluacion', label: 'Evaluación' },
] as const;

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
    topRuleClass: 'border-t-4 border-t-[#C2593F]',
    panelBorderClass: 'border-[#C2593F]/50',
    badgeClass: 'border-[#C2593F] bg-[#C2593F] text-[#FFFFFF]',
    dotClass: 'bg-[#C2593F]',
    selectedRowClass: 'border-[#C2593F] bg-[#FFFFFF]',
    actionButtonClass:
      'bg-[#C2593F] text-[#FFFFFF] hover:bg-[#0F3D3E] focus-visible:outline-[#C2593F]',
    activeTextClass: 'text-[#C2593F]',
  },
  prioritaria: {
    badgeLabel: 'Atención prioritaria · 24–48h',
    shortTag: '24–48h',
    topRuleClass: 'border-t-4 border-t-[#0F3D3E]',
    panelBorderClass: 'border-[#0F3D3E]/40',
    badgeClass: 'border-[#0F3D3E] bg-[#0F3D3E] text-[#FFFFFF]',
    dotClass: 'bg-[#0F3D3E]',
    selectedRowClass: 'border-[#0F3D3E] bg-[#FFFFFF]',
    actionButtonClass:
      'bg-[#0F3D3E] text-[#FFFFFF] hover:bg-[#4F5E5B] focus-visible:outline-[#0F3D3E]',
    activeTextClass: 'text-[#0F3D3E]',
  },
  programada: {
    badgeLabel: 'Consulta programada',
    shortTag: 'Programada',
    topRuleClass: 'border-t-4 border-t-[#4F5E5B]',
    panelBorderClass: 'border-[#CEDAD3]',
    badgeClass: 'border-[#0F3D3E] bg-[#FFFFFF] text-[#0F3D3E]',
    dotClass: 'border border-[#4F5E5B] bg-[#EEF3F0]',
    selectedRowClass: 'border-[#0F3D3E] bg-[#FFFFFF]',
    actionButtonClass:
      'bg-[#0F3D3E] text-[#FFFFFF] hover:bg-[#4F5E5B] focus-visible:outline-[#0F3D3E]',
    activeTextClass: 'text-[#0F3D3E]',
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
    title: 'Biomicroscopía con lámpara de hendidura',
    summary:
      'Evaluación óptica de alta precisión para examinar cada capa anterior y media del ojo sin molestias.',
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
    id: 'glaucoma',
    code: 'MOD-02',
    title: 'Tonometría sin anestesia / control de glaucoma',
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
  {
    id: 'cornea',
    code: 'MOD-03',
    title: 'Úlcera corneal y microcirugía',
    summary:
      'Intervención reconstructiva con sutura delicada para proteger la transparencia y estructura del ojo.',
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
    id: 'parpados',
    code: 'MOD-04',
    title: 'Cirugía de párpados (entropión / ectropión)',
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
    id: 'cataratas',
    code: 'MOD-05',
    title: 'Evaluación de cataratas y retina',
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
];

const SPECIES_ROOM_DETAILS: readonly SpeciesRoomDetail[] = [
  {
    id: 'perro',
    index: 'ESP · 01',
    title: 'Perros',
    subtitle: 'Caninos de todas las tallas, cachorros y pacientes senior.',
    handling:
      'Evaluación sobre superficie antideslizante o a ras de suelo en perros grandes o nerviosos, sin maniobras bruscas ni sujeción innecesaria.',
    lighting:
      'Transición gradual a penumbra controlada para biomicroscopía, tinción con fluoresceína y revisión de fondo de ojo sin deslumbramiento.',
    pacing:
      'Citas de 35 a 45 minutos con pausas respiratorias para razas braquicéfalas y tiempo suficiente para explicar cada hallazgo al tutor.',
    transportTip:
      'Usa collar isabelino rígido antes de salir si intenta rascarse o frotarse el rostro.',
    ctaLabel: 'Evaluar síntomas en perro',
  },
  {
    id: 'gato',
    index: 'ESP · 02',
    title: 'Gatos',
    subtitle: 'Atención respetuosa para felinos sensibles al ruido y la luz.',
    handling:
      'Ingreso directo desde la base de su transportadora, respetando su postura corporal y empleando toallas tibias para brindar resguardo durante el examen.',
    lighting:
      'Sala silenciosa y luz tenue constante que reduce la dilatación pupilar por estrés y facilita la lectura de presión intraocular y córnea.',
    pacing:
      'Bloques horarios espaciados para minimizar coincidencias en sala de espera con perros y evitar tiempos prolongados fuera de casa.',
    transportTip:
      'Cubre la transportadora rígida con una manta ligera para amortiguar estímulos visuales en el camino.',
    ctaLabel: 'Evaluar síntomas en gato',
  },
  {
    id: 'exotico',
    index: 'ESP · 03',
    title: 'Mascotas exóticas',
    subtitle: 'Conejos, cobayos, pequeños mamíferos y fauna de compañía.',
    handling:
      'Manipulación breve y estable para proteger ojos prominentes y evaluar signos asociados a sustrato, polvo de heno o raíces dentales.',
    lighting:
      'Iluminación focal de baja temperatura y aumento óptico dedicado para estudiar cristalinos y córneas pequeñas con máxima delicadeza.',
    pacing:
      'Sesiones ágiles y coordinadas en ambiente templado para cuidar el ritmo respiratorio, la hidratación y el apetito tras la consulta.',
    transportTip:
      'Utiliza una transportadora ventilada con papel absorbente limpio, sin heno suelto cerca del rostro.',
    ctaLabel: 'Evaluar síntomas en exótico',
  },
];

const REFERRAL_STEPS: readonly ReferralStep[] = [
  {
    code: 'REF-01',
    title: 'Envío de motivo e historial',
    description:
      'La clínica o médico veterinario referente detalla los signos observados, diagnósticos previos, exámenes de sangre y colirios en curso.',
  },
  {
    code: 'REF-02',
    title: 'Evaluación oftalmológica específica',
    description:
      'Realizamos biomicroscopía, tonometría y tinciones diagnósticas respetando la medicación sistémica indicada por el profesional de cabecera.',
  },
  {
    code: 'REF-03',
    title: 'Informe clínico de retorno',
    description:
      'Entregamos al tutor y al médico tratante un informe claro con hallazgos, pronóstico, registro numérico de presión y plan terapéutico conjunto.',
  },
];

const FAQ_ITEMS: readonly FaqItem[] = [
  {
    id: 'llevar',
    code: 'PRE-01',
    question: '¿Qué llevar a la cita?',
    answer:
      'Trae los frascos o fotografías legibles de todos los colirios o pomadas usados en las últimas semanas, la hoja de derivación si te remitió tu veterinario, análisis recientes (hemograma o controles de presión arterial) y un collar isabelino rígido si ya cuentas con uno.',
  },
  {
    id: 'ayuno',
    code: 'PRE-02',
    question: '¿Necesita ayuno previo?',
    answer:
      'No se requiere ayuno para la consulta oftalmológica inicial, la biomicroscopía con lámpara de hendidura ni la tonometría. Solo se coordina ayuno previo cuando se programa una microcirugía o sedación anestésica.',
  },
  {
    id: 'gotas',
    code: 'PRE-03',
    question: '¿Puedo aplicar gotas antes de venir?',
    answer:
      'Evita iniciar gotas nuevas, remedios caseros o colirios de farmacia antes de la evaluación. Si tu veterinario ya indicó un tratamiento, mantén su horario habitual y anota la hora de la última aplicación. Procura no limpiar toda la secreción justo antes de ingresar para poder valorarla.',
  },
  {
    id: 'duracion',
    code: 'PRE-04',
    question: '¿Cuánto tiempo dura la consulta?',
    answer:
      'Una evaluación ocular completa suele tomar entre 25 y 45 minutos, o hasta 50 minutos si se requiere dilatación pupilar para examinar cristalino y retina. Trabajamos por cita para revisar cada detalle con calma y responder tus preguntas.',
  },
];

const MODALITY_OPTIONS: readonly ModalityOption[] = [
  {
    id: 'programada',
    label: 'Evaluación programada',
    description: 'Controles preventivos, secreción leve o seguimiento.',
  },
  {
    id: 'derivacion',
    label: 'Derivación de veterinario',
    description: 'Informe conjunto para clínicas y médicos referentes.',
  },
  {
    id: 'prioridad',
    label: 'Prioridad ocular',
    description: 'Dolor, trauma reciente, parpadeo o cambio visual agudo.',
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

function OcuvetOpticalMark({ className = 'h-6 w-6' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 32 32"
      className={className}
      fill="none"
    >
      <circle cx="16" cy="16" r="13.5" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1.25" />
      <circle cx="16" cy="16" r="8.5" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="16" cy="16" r="3" fill="currentColor" />
    </svg>
  );
}

export function OcuvetOftalmologiaSite() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Triage state
  const [triageSpecies, setTriageSpecies] = useState<SpeciesId>('perro');
  const [selectedSymptomId, setSelectedSymptomId] = useState<SymptomId>('parpadeo');
  const [triageJustTransferred, setTriageJustTransferred] = useState(false);

  // Procedures ledger state
  const [openProcedureId, setOpenProcedureId] = useState<ProcedureId | null>('lampara');

  // FAQ accordion state
  const [openFaqId, setOpenFaqId] = useState<FaqId | null>('llevar');

  // Booking form state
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
  const isUrgentSymptom = activeSymptom.priority === 'urgencia';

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
  const effectiveModality = submitted?.modality ?? modality;
  const docketHasUrgency = priorityContext === 'urgencia';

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

  function handleSpeciesJumpToTriage(speciesId: SpeciesId) {
    setTriageSpecies(speciesId);
    setTriageJustTransferred(false);
    scrollToSection('triaje');
  }

  function handleStartReferralBooking() {
    setModality('derivacion');
    setPriorityContext(null);
    setSubmitted(null);
    setPrefillSourceLabel('Red de derivación veterinaria');
    if (!symptomSummary.trim()) {
      setSymptomSummary(
        'Paciente derivado para evaluación oftalmológica con lámpara de hendidura e informe de retorno.',
      );
      setFormErrors((prev) => ({ ...prev, symptomSummary: undefined }));
    }
    scrollToSection('evaluacion');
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
    setPrefillSourceLabel(`Protocolo ${module.code}: ${module.title}`);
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

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="min-h-screen w-full overflow-x-clip bg-[#EEF3F0] text-[#0F3D3E] antialiased selection:bg-[#0F3D3E] selection:text-[#FFFFFF]"
        style={FONT_BODY}
      >
        {/* Top Clinical Urgency Strip */}
        <div className="w-full bg-[#0F3D3E] text-[#FFFFFF]">
          <div className="mx-auto flex max-w-7xl items-center justify-center px-4 py-2.5 text-center sm:px-8 lg:px-12">
            <p
              className="text-[0.65rem] font-medium uppercase leading-[1.45] tracking-[0.14em] sm:text-[0.7rem]"
              style={FONT_MONO}
            >
              OFTALMOLOGÍA VETERINARIA · MIRAFLORES · EMERGENCIAS OCULARES CON TRIAJE PREVIO
            </p>
          </div>
        </div>

        {/* Flat Crisp Navbar */}
        <header className="sticky top-0 z-40 w-full border-b border-[#CEDAD3] bg-[#FFFFFF]">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-8 lg:px-12">
            <a
              href="#inicio"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('inicio');
              }}
              className="flex shrink-0 items-center gap-2.5 text-[#0F3D3E] transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0F3D3E]"
            >
              <OcuvetOpticalMark className="h-6 w-6 shrink-0" />
              <span className="leading-none">
                <span
                  className="block text-[1.45rem] font-medium tracking-[-0.02em] text-[#0F3D3E]"
                  style={FONT_DISPLAY}
                >
                  Ocuvet
                </span>
              </span>
            </a>

            <nav
              aria-label="Navegación principal"
              className="hidden items-center gap-7 md:flex"
            >
              {NAV_LINKS.map((link) => (
                <a
                  key={link.id}
                  href={`#${link.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection(link.id);
                  }}
                  className="whitespace-nowrap border-b border-transparent py-1 text-[0.84rem] font-medium text-[#4F5E5B] transition-colors hover:border-[#0F3D3E] hover:text-[#0F3D3E] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0F3D3E]"
                >
                  {link.label}
                </a>
              ))}
            </nav>

            <div className="flex shrink-0 items-center gap-2.5">
              <button
                type="button"
                onClick={() => scrollToSection('evaluacion')}
                className="hidden whitespace-nowrap border border-[#0F3D3E] bg-[#0F3D3E] px-4 py-2 text-[0.82rem] font-medium text-[#FFFFFF] transition-colors hover:bg-[#FFFFFF] hover:text-[#0F3D3E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F3D3E] md:inline-flex md:items-center md:gap-2"
              >
                <span>Solicitar cita</span>
              </button>

              <button
                type="button"
                aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
                aria-expanded={mobileMenuOpen}
                aria-controls="ocuvet-mobile-nav"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                className="inline-flex h-10 w-10 items-center justify-center border border-[#CEDAD3] bg-[#FFFFFF] text-[#0F3D3E] transition-colors hover:border-[#0F3D3E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F3D3E] md:hidden"
              >
                {mobileMenuOpen ? (
                  <X className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <Menu className="h-5 w-5" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {/* Flat Mobile Drawer */}
          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.nav
                id="ocuvet-mobile-nav"
                aria-label="Menú móvil"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
                className="overflow-hidden border-t border-[#CEDAD3] bg-[#FFFFFF] md:hidden"
              >
                <div className="mx-auto max-w-7xl px-4 py-4 sm:px-8">
                  <div className="divide-y divide-[#CEDAD3]">
                    {[...NAV_LINKS, { id: 'sede', label: 'Sede Miraflores' }].map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => scrollToSection(item.id)}
                        className="flex w-full items-center justify-between py-3.5 text-left text-[0.95rem] font-medium text-[#0F3D3E]"
                      >
                        <span>{item.label}</span>
                        <ArrowRight className="h-4 w-4 text-[#4F5E5B]" aria-hidden="true" />
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => scrollToSection('evaluacion')}
                    className="mt-4 inline-flex w-full items-center justify-center gap-2 border border-[#0F3D3E] bg-[#0F3D3E] px-4 py-3 text-sm font-medium text-[#FFFFFF]"
                  >
                    <span>Solicitar cita</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </motion.nav>
            )}
          </AnimatePresence>
        </header>

        <main>
          {/* 1. Photo-LEFT / Structured Clinical Column-RIGHT Hero */}
          <section
            id="inicio"
            className="border-b border-[#CEDAD3] bg-[#EEF3F0]"
          >
            <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16 lg:px-12 lg:py-24">
              <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-14">
                {/* LEFT: Unobstructed Golden Retriever Portrait */}
                <motion.figure
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, ease: EDITORIAL_EASE }}
                  className="min-w-0 lg:col-span-5"
                >
                  <div className="border border-[#CEDAD3] bg-[#FFFFFF] p-2">
                    <div className="aspect-square w-full overflow-hidden bg-[#EEF3F0] sm:aspect-[4/5]">
                      <img
                        src="/images/projects/ocuvet-oftalmologia.webp"
                        alt="Golden retriever tranquilo durante una evaluación oftalmológica en la sala de Ocuvet frente a una lámpara de hendidura"
                        className="h-full w-full object-cover object-top"
                      />
                    </div>
                  </div>
                  <figcaption
                    className="mt-3 flex flex-wrap items-center justify-between gap-2 border-b border-[#CEDAD3] pb-3 text-[0.68rem] uppercase tracking-[0.1em] text-[#4F5E5B]"
                    style={FONT_MONO}
                  >
                    <span>Sala de bajo estrés · Lámpara de hendidura</span>
                    <span>Miraflores · Lima</span>
                  </figcaption>
                </motion.figure>

                {/* RIGHT: Structured Clinical Editorial Column */}
                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.08, ease: EDITORIAL_EASE }}
                  className="min-w-0 lg:col-span-7"
                >
                  <p
                    className="flex items-center gap-3 text-[0.7rem] font-medium uppercase tracking-[0.16em] text-[#4F5E5B]"
                    style={FONT_MONO}
                  >
                    <span className="inline-block h-px w-8 bg-[#0F3D3E]" aria-hidden="true" />
                    <span>Cuaderno clínico · Oftalmología &amp; Microcirugía</span>
                  </p>

                  <h1
                    className="mt-6 text-balance text-[2.35rem] font-normal leading-[1.08] tracking-[-0.02em] text-[#0F3D3E] sm:text-[3.1rem] lg:text-[3.55rem]"
                    style={FONT_DISPLAY}
                  >
                    Cuidado ocular claro y sereno para quien te acompaña siempre.
                  </h1>

                  <p className="mt-6 max-w-2xl text-[1.02rem] leading-[1.72] text-[#4F5E5B] sm:text-[1.08rem]">
                    Atención hiperespecializada en microcirugía corneal, párpados y
                    biomicroscopía con lámpara de hendidura. Trabajamos en una sala de
                    bajo estrés, explicando cada hallazgo con cercanía y en coordinación
                    directa con tu veterinario de cabecera.
                  </p>

                  <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                    <button
                      type="button"
                      onClick={() => scrollToSection('triaje')}
                      className="inline-flex items-center justify-center gap-2.5 border border-[#0F3D3E] bg-[#0F3D3E] px-6 py-3.5 text-sm font-medium text-[#FFFFFF] transition-colors hover:bg-[#FFFFFF] hover:text-[#0F3D3E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F3D3E]"
                    >
                      <span>Hacer triaje ocular</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => scrollToSection('evaluacion')}
                      className="inline-flex items-center justify-center gap-2.5 border border-[#0F3D3E] bg-[#FFFFFF] px-6 py-3.5 text-sm font-medium text-[#0F3D3E] transition-colors hover:bg-[#0F3D3E] hover:text-[#FFFFFF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F3D3E]"
                    >
                      <span>Solicitar evaluación</span>
                    </button>
                  </div>

                  {/* 3 Hairline-Ruled Clinical Indicators */}
                  <div className="mt-12 grid grid-cols-1 gap-6 border-t border-[#CEDAD3] pt-8 sm:grid-cols-3">
                    <div>
                      <p
                        className="text-[0.68rem] uppercase tracking-[0.14em] text-[#4F5E5B]"
                        style={FONT_MONO}
                      >
                        01 · Diagnóstico
                      </p>
                      <p
                        className="mt-2 text-[1.12rem] font-medium leading-[1.28] text-[#0F3D3E]"
                        style={FONT_DISPLAY}
                      >
                        Óptica de precisión
                      </p>
                      <p className="mt-1.5 text-[0.84rem] leading-[1.55] text-[#4F5E5B]">
                        Lámpara de hendidura y tonometría sin anestesia.
                      </p>
                    </div>
                    <div className="sm:border-l sm:border-[#CEDAD3] sm:pl-6">
                      <p
                        className="text-[0.68rem] uppercase tracking-[0.14em] text-[#4F5E5B]"
                        style={FONT_MONO}
                      >
                        02 · Pacientes
                      </p>
                      <p
                        className="mt-2 text-[1.12rem] font-medium leading-[1.28] text-[#0F3D3E]"
                        style={FONT_DISPLAY}
                      >
                        Perros, gatos y exóticos
                      </p>
                      <p className="mt-1.5 text-[0.84rem] leading-[1.55] text-[#4F5E5B]">
                        Protocolo tranquilo y luz regulada por especie.
                      </p>
                    </div>
                    <div className="sm:border-l sm:border-[#CEDAD3] sm:pl-6">
                      <p
                        className="text-[0.68rem] uppercase tracking-[0.14em] text-[#4F5E5B]"
                        style={FONT_MONO}
                      >
                        03 · Red clínica
                      </p>
                      <p
                        className="mt-2 text-[1.12rem] font-medium leading-[1.28] text-[#0F3D3E]"
                        style={FONT_DISPLAY}
                      >
                        Informe a tu veterinario
                      </p>
                      <p className="mt-1.5 text-[0.84rem] leading-[1.55] text-[#4F5E5B]">
                        Seguimiento conjunto con clínicas referentes.
                      </p>
                    </div>
                  </div>
                </motion.div>
              </div>
            </div>
          </section>

          {/* 2. Triaje Ocular Interactivo */}
          <section
            id="triaje"
            className="scroll-mt-20 border-b border-[#CEDAD3] bg-[#FFFFFF]"
          >
            <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24">
              <div className="flex flex-col justify-between gap-8 border-b border-[#CEDAD3] pb-10 lg:flex-row lg:items-end">
                <div className="max-w-2xl">
                  <p
                    className="text-[0.7rem] font-medium uppercase tracking-[0.16em] text-[#4F5E5B]"
                    style={FONT_MONO}
                  >
                    Sección 01 · Triaje ocular inmediato
                  </p>
                  <h2
                    className="mt-4 text-balance text-[2rem] font-normal leading-[1.12] tracking-[-0.02em] text-[#0F3D3E] sm:text-[2.65rem]"
                    style={FONT_DISPLAY}
                  >
                    ¿Qué estás notando en los ojos de tu mascota?
                  </h2>
                  <p className="mt-3 text-[0.98rem] leading-[1.68] text-[#4F5E5B]">
                    Elige la especie y el signo principal para orientar la urgencia,
                    revisar cuidados inmediatos seguros y saber qué evitar antes de acudir
                    a consulta en Miraflores.
                  </p>
                </div>

                <div className="shrink-0">
                  <span
                    className="block text-[0.68rem] uppercase tracking-[0.14em] text-[#4F5E5B]"
                    style={FONT_MONO}
                  >
                    Especie del paciente
                  </span>
                  <div
                    role="group"
                    aria-label="Seleccionar especie para el triaje"
                    className="mt-2.5 inline-flex w-full border border-[#CEDAD3] bg-[#EEF3F0] p-1 sm:w-auto"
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
                          className={`relative flex-1 whitespace-nowrap px-4 py-2 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F3D3E] sm:flex-initial ${
                            isActive
                              ? 'text-[#FFFFFF]'
                              : 'text-[#4F5E5B] hover:text-[#0F3D3E]'
                          }`}
                        >
                          {isActive && (
                            <motion.span
                              layoutId="ocuvet-triage-species"
                              transition={{ type: 'spring', stiffness: 420, damping: 36 }}
                              className="absolute inset-0 bg-[#0F3D3E]"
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

              <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-10">
                {/* Left: Symptom Index Grid */}
                <div className="min-w-0 lg:col-span-7">
                  <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                    <span
                      className="text-[0.68rem] uppercase tracking-[0.14em] text-[#4F5E5B]"
                      style={FONT_MONO}
                    >
                      Signos frecuentes (SX-01 — SX-06)
                    </span>
                    <div
                      className="flex flex-wrap items-center gap-4 text-[0.68rem] uppercase tracking-[0.08em] text-[#4F5E5B]"
                      style={FONT_MONO}
                    >
                      <span className="inline-flex items-center gap-1.5 text-[#C2593F]">
                        <span className="h-2 w-2 bg-[#C2593F]" aria-hidden="true" />
                        Urgencia hoy
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-[#0F3D3E]">
                        <span className="h-2 w-2 bg-[#0F3D3E]" aria-hidden="true" />
                        24–48h
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span
                          className="h-2 w-2 border border-[#4F5E5B] bg-[#EEF3F0]"
                          aria-hidden="true"
                        />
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
                      const isUrgent = symptom.priority === 'urgencia';

                      return (
                        <button
                          key={symptom.id}
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() => handleSelectSymptom(symptom.id)}
                          className={`group flex min-w-0 flex-col justify-between border p-5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F3D3E] ${
                            isSelected
                              ? `${tier.selectedRowClass} ${tier.topRuleClass}`
                              : 'border-[#CEDAD3] bg-[#EEF3F0]/55 hover:border-[#0F3D3E] hover:bg-[#FFFFFF]'
                          }`}
                        >
                          <div className="flex w-full items-start justify-between gap-3">
                            <span
                              className={`flex h-9 w-9 shrink-0 items-center justify-center border ${
                                isSelected && isUrgent
                                  ? 'border-[#C2593F] bg-[#C2593F] text-[#FFFFFF]'
                                  : isSelected
                                    ? 'border-[#0F3D3E] bg-[#0F3D3E] text-[#FFFFFF]'
                                    : 'border-[#CEDAD3] bg-[#FFFFFF] text-[#0F3D3E]'
                              }`}
                            >
                              <Icon className="h-4 w-4" aria-hidden="true" />
                            </span>
                            <div className="flex items-center gap-2">
                              <span
                                className="text-[0.68rem] font-medium text-[#4F5E5B]"
                                style={FONT_MONO}
                              >
                                {symptom.code}
                              </span>
                              <span
                                className={`h-2.5 w-2.5 ${tier.dotClass}`}
                                aria-hidden="true"
                              />
                            </div>
                          </div>

                          <div className="mt-4">
                            <span
                              className="block text-[1.12rem] font-medium leading-[1.28] text-[#0F3D3E]"
                              style={FONT_DISPLAY}
                            >
                              {symptom.label}
                            </span>
                            <span className="mt-1.5 block text-[0.83rem] leading-[1.52] text-[#4F5E5B]">
                              {symptom.shortHint}
                            </span>
                          </div>

                          <div className="mt-5 flex items-center justify-between gap-2 border-t border-[#CEDAD3] pt-3">
                            <span
                              className={`text-[0.67rem] font-medium uppercase tracking-[0.06em] ${
                                isUrgent ? 'text-[#C2593F]' : 'text-[#4F5E5B]'
                              }`}
                              style={FONT_MONO}
                            >
                              {symptom.windowLabel}
                            </span>
                            {isSelected && (
                              <span
                                className={`text-[0.65rem] font-semibold uppercase tracking-[0.1em] ${tier.activeTextClass}`}
                                style={FONT_MONO}
                              >
                                Seleccionado
                              </span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <p className="mt-5 flex items-start gap-3 border border-[#CEDAD3] bg-[#EEF3F0] px-4 py-3.5 text-[0.82rem] leading-[1.58] text-[#4F5E5B]">
                    <Stethoscope
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#0F3D3E]"
                      aria-hidden="true"
                    />
                    <span>
                      Esta guía orienta la urgencia inicial y no reemplaza la
                      biomicroscopía ni el examen presencial con un médico veterinario
                      oftalmólogo.
                    </span>
                  </p>
                </div>

                {/* Right: Clinical Triage Guidance Record */}
                <div className="min-w-0 lg:sticky lg:top-24 lg:col-span-5">
                  <AnimatePresence mode="wait">
                    <motion.article
                      key={`${activeSymptom.id}-${triageSpecies}`}
                      aria-live="polite"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
                      className={`border bg-[#EEF3F0] ${activePriorityStyle.panelBorderClass} ${activePriorityStyle.topRuleClass}`}
                    >
                      <div className="p-6 sm:p-7">
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#CEDAD3] pb-4">
                          <span
                            className={`inline-flex items-center gap-2 border px-2.5 py-1 text-[0.66rem] font-semibold uppercase tracking-[0.08em] ${activePriorityStyle.badgeClass}`}
                            style={FONT_MONO}
                          >
                            {activePriorityStyle.badgeLabel}
                          </span>
                          <span
                            className="text-[0.68rem] uppercase tracking-[0.08em] text-[#4F5E5B]"
                            style={FONT_MONO}
                          >
                            {activeSpeciesLabel} · {activeSymptom.code}
                          </span>
                        </div>

                        <div className="mt-5 flex items-start gap-3.5">
                          <span
                            className={`flex h-10 w-10 shrink-0 items-center justify-center border ${
                              isUrgentSymptom
                                ? 'border-[#C2593F] bg-[#FFFFFF] text-[#C2593F]'
                                : 'border-[#CEDAD3] bg-[#FFFFFF] text-[#0F3D3E]'
                            }`}
                          >
                            <ActiveSymptomIcon className="h-5 w-5" aria-hidden="true" />
                          </span>
                          <div className="min-w-0">
                            <h3
                              className="text-[1.45rem] font-normal leading-[1.18] tracking-[-0.015em] text-[#0F3D3E]"
                              style={FONT_DISPLAY}
                            >
                              {activeSymptom.label}
                            </h3>
                            <p
                              className={`mt-1 text-[0.72rem] uppercase tracking-[0.08em] ${
                                isUrgentSymptom ? 'text-[#C2593F]' : 'text-[#4F5E5B]'
                              }`}
                              style={FONT_MONO}
                            >
                              Ventana sugerida: {activeSymptom.windowLabel}
                            </p>
                          </div>
                        </div>

                        <p className="mt-5 text-[0.92rem] leading-[1.66] text-[#0F3D3E]">
                          {activeSymptom.clinicalSummary}
                        </p>

                        <div className="mt-5 border-l-2 border-[#0F3D3E] bg-[#FFFFFF] px-4 py-3 text-[0.83rem] leading-[1.6] text-[#4F5E5B]">
                          <span className="font-semibold text-[#0F3D3E]">
                            Nota para {activeSpeciesLabel.toLowerCase()}:{' '}
                          </span>
                          {activeSymptom.speciesNote[triageSpecies]}
                        </div>

                        <div className="mt-6 space-y-4">
                          <div className="border border-[#CEDAD3] bg-[#FFFFFF] p-4">
                            <h4
                              className="flex items-center gap-2 text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-[#0F3D3E]"
                              style={FONT_MONO}
                            >
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              Qué hacer ahora
                            </h4>
                            <ul className="mt-3 space-y-2">
                              {activeSymptom.doList.map((item) => (
                                <li
                                  key={item}
                                  className="flex items-start gap-2.5 text-[0.84rem] leading-[1.52] text-[#0F3D3E]"
                                >
                                  <span
                                    className="mt-2 h-1.5 w-1.5 shrink-0 bg-[#0F3D3E]"
                                    aria-hidden="true"
                                  />
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div
                            className={`border bg-[#FFFFFF] p-4 ${
                              isUrgentSymptom ? 'border-[#C2593F]/50' : 'border-[#CEDAD3]'
                            }`}
                          >
                            <h4
                              className={`flex items-center gap-2 text-[0.68rem] font-semibold uppercase tracking-[0.12em] ${
                                isUrgentSymptom ? 'text-[#C2593F]' : 'text-[#4F5E5B]'
                              }`}
                              style={FONT_MONO}
                            >
                              <Ban className="h-3.5 w-3.5" aria-hidden="true" />
                              Qué evitar
                            </h4>
                            <ul className="mt-3 space-y-2">
                              {activeSymptom.avoidList.map((item) => (
                                <li
                                  key={item}
                                  className="flex items-start gap-2.5 text-[0.84rem] leading-[1.52] text-[#4F5E5B]"
                                >
                                  <span
                                    className={`mt-2 h-1.5 w-1.5 shrink-0 ${
                                      isUrgentSymptom ? 'bg-[#C2593F]' : 'bg-[#4F5E5B]'
                                    }`}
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
                          className={`mt-6 inline-flex w-full items-center justify-center gap-2 px-5 py-3.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 ${activePriorityStyle.actionButtonClass}`}
                        >
                          <span>Prellenar solicitud con este síntoma</span>
                          <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
                        </button>

                        {triageJustTransferred && (
                          <p className="mt-3 flex items-center justify-center gap-1.5 text-xs font-medium text-[#0F3D3E]">
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Síntoma y especie transferidos al formulario.</span>
                          </p>
                        )}
                      </div>
                    </motion.article>
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </section>

          {/* 3. Procedimientos & Microcirugía — Hairline Clinical Ledger */}
          <section
            id="procedimientos"
            className="scroll-mt-20 border-b border-[#CEDAD3] bg-[#EEF3F0]"
          >
            <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24">
              <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
                {/* Left Sticky Editorial Intro */}
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 'some' }}
                  transition={{ duration: 0.5, ease: EDITORIAL_EASE }}
                  className="min-w-0 lg:sticky lg:top-24 lg:col-span-4"
                >
                  <p
                    className="text-[0.7rem] font-medium uppercase tracking-[0.16em] text-[#4F5E5B]"
                    style={FONT_MONO}
                  >
                    Sección 02 · Registro de protocolos
                  </p>
                  <h2
                    className="mt-4 text-balance text-[2rem] font-normal leading-[1.12] tracking-[-0.02em] text-[#0F3D3E] sm:text-[2.45rem]"
                    style={FONT_DISPLAY}
                  >
                    Procedimientos y microcirugía explicados con claridad
                  </h2>
                  <p className="mt-4 text-[0.95rem] leading-[1.7] text-[#4F5E5B]">
                    Cada protocolo prioriza el alivio del dolor y la preservación visual.
                    Abre cualquier fila del registro para consultar duración estimada,
                    manejo anestésico y cuidados de recuperación en casa.
                  </p>

                  <div className="mt-8 border-t border-b border-[#CEDAD3] py-4">
                    <div className="flex items-center justify-between gap-4">
                      <span
                        className="text-[0.68rem] uppercase tracking-[0.12em] text-[#4F5E5B]"
                        style={FONT_MONO}
                      >
                        Protocolos activos
                      </span>
                      <span
                        className="text-[0.78rem] font-semibold text-[#0F3D3E]"
                        style={FONT_MONO}
                      >
                        05 módulos
                      </span>
                    </div>
                  </div>

                  <div className="mt-6 border border-[#CEDAD3] bg-[#FFFFFF] p-5">
                    <p
                      className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-[#0F3D3E]"
                      style={FONT_MONO}
                    >
                      Enfoque conservador primero
                    </p>
                    <p className="mt-2 text-[0.84rem] leading-[1.64] text-[#4F5E5B]">
                      Solo recomendamos intervención quirúrgica cuando la biomicroscopía
                      confirma un beneficio real para el confort y la visión de tu mascota.
                    </p>
                  </div>
                </motion.div>

                {/* Right Hairline Clinical Ledger */}
                <div className="min-w-0 border-t border-[#CEDAD3] lg:col-span-8">
                  {PROCEDURE_MODULES.map((module) => {
                    const isOpen = openProcedureId === module.id;
                    const panelId = `procedure-panel-${module.id}`;
                    const buttonId = `procedure-btn-${module.id}`;

                    return (
                      <div
                        key={module.id}
                        className={`border-b border-[#CEDAD3] transition-colors ${
                          isOpen ? 'bg-[#FFFFFF]' : 'bg-transparent hover:bg-[#FFFFFF]/65'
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
                            className="flex w-full items-start justify-between gap-4 px-4 py-6 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#0F3D3E] sm:px-6"
                          >
                            <div className="grid min-w-0 flex-1 grid-cols-1 gap-2 sm:grid-cols-12 sm:items-baseline sm:gap-4">
                              <span
                                className="text-[0.72rem] font-medium tracking-[0.08em] text-[#4F5E5B] sm:col-span-2"
                                style={FONT_MONO}
                              >
                                {module.code}
                              </span>
                              <div className="min-w-0 sm:col-span-7">
                                <span
                                  className="block text-[1.28rem] font-normal leading-[1.22] tracking-[-0.015em] text-[#0F3D3E] sm:text-[1.42rem]"
                                  style={FONT_DISPLAY}
                                >
                                  {module.title}
                                </span>
                                <span className="mt-1.5 block text-[0.87rem] leading-[1.55] text-[#4F5E5B]">
                                  {module.summary}
                                </span>
                              </div>
                              <span
                                className="hidden text-right text-[0.72rem] text-[#4F5E5B] sm:col-span-3 sm:block"
                                style={FONT_MONO}
                              >
                                {module.duration}
                              </span>
                            </div>

                            <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center border border-[#CEDAD3] text-[#0F3D3E]">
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
                              transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
                              className="overflow-hidden"
                            >
                              <div className="border-t border-[#CEDAD3] px-4 pt-6 pb-7 sm:px-6">
                                <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
                                  <div className="md:col-span-7">
                                    <p
                                      className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-[#4F5E5B]"
                                      style={FONT_MONO}
                                    >
                                      Propósito clínico
                                    </p>
                                    <p className="mt-2.5 text-[0.92rem] leading-[1.68] text-[#0F3D3E]">
                                      {module.purpose}
                                    </p>

                                    <div className="mt-5">
                                      <p
                                        className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-[#4F5E5B]"
                                        style={FONT_MONO}
                                      >
                                        Indicaciones habituales
                                      </p>
                                      <ul className="mt-2.5 flex flex-wrap gap-2">
                                        {module.indications.map((indication) => (
                                          <li
                                            key={indication}
                                            className="border border-[#CEDAD3] bg-[#EEF3F0] px-2.5 py-1 text-xs text-[#0F3D3E]"
                                          >
                                            {indication}
                                          </li>
                                        ))}
                                      </ul>
                                    </div>
                                  </div>

                                  <div className="flex flex-col justify-between gap-5 border-t border-[#CEDAD3] pt-5 md:col-span-5 md:border-t-0 md:border-l md:pt-0 md:pl-6">
                                    <div className="space-y-4">
                                      <div>
                                        <p
                                          className="flex items-center gap-1.5 text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-[#4F5E5B]"
                                          style={FONT_MONO}
                                        >
                                          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                                          Duración y manejo
                                        </p>
                                        <p className="mt-1.5 text-sm font-semibold text-[#0F3D3E]">
                                          {module.duration}
                                        </p>
                                        <p className="mt-0.5 text-[0.82rem] leading-[1.52] text-[#4F5E5B]">
                                          {module.anesthesia}
                                        </p>
                                      </div>

                                      <div>
                                        <p
                                          className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-[#4F5E5B]"
                                          style={FONT_MONO}
                                        >
                                          Recuperación
                                        </p>
                                        <p className="mt-1.5 text-[0.82rem] leading-[1.6] text-[#4F5E5B]">
                                          {module.recovery}
                                        </p>
                                      </div>
                                    </div>

                                    <button
                                      type="button"
                                      onClick={() => handlePrefillFromProcedure(module)}
                                      className="inline-flex w-full items-center justify-center gap-2 border border-[#0F3D3E] bg-[#0F3D3E] px-4 py-2.5 text-xs font-medium text-[#FFFFFF] transition-colors hover:bg-[#FFFFFF] hover:text-[#0F3D3E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F3D3E]"
                                    >
                                      <span>Consultar por este protocolo</span>
                                      <ArrowDownRight className="h-3.5 w-3.5" aria-hidden="true" />
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>

          {/* 4. Sala de Bajo Estrés por Especie — 3 Dedicated Columns */}
          <section
            id="especies"
            className="scroll-mt-20 border-b border-[#CEDAD3] bg-[#FFFFFF]"
          >
            <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24">
              <div className="max-w-2xl">
                <p
                  className="text-[0.7rem] font-medium uppercase tracking-[0.16em] text-[#4F5E5B]"
                  style={FONT_MONO}
                >
                  Sección 03 · Sala de bajo estrés por especie
                </p>
                <h2
                  className="mt-4 text-balance text-[2rem] font-normal leading-[1.12] tracking-[-0.02em] text-[#0F3D3E] sm:text-[2.55rem]"
                  style={FONT_DISPLAY}
                >
                  El examen ocular cambia cuando el entorno acompaña con calma
                </h2>
                <p className="mt-3 text-[0.98rem] leading-[1.7] text-[#4F5E5B]">
                  Adaptamos la iluminación, el ritmo de la agenda y el manejo clínico a la
                  anatomía y sensibilidad de cada especie.
                </p>
              </div>

              <div className="mt-12 grid grid-cols-1 border-t border-b border-[#CEDAD3] lg:grid-cols-3 lg:divide-x lg:divide-[#CEDAD3]">
                {SPECIES_ROOM_DETAILS.map((room, index) => (
                  <motion.article
                    key={room.id}
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 'some' }}
                    transition={{
                      duration: 0.45,
                      delay: index * 0.06,
                      ease: EDITORIAL_EASE,
                    }}
                    className={`flex min-w-0 flex-col justify-between py-8 lg:px-8 ${
                      index === 0 ? 'lg:pl-0' : ''
                    } ${index === 2 ? 'lg:pr-0' : ''} ${
                      index > 0 ? 'border-t border-[#CEDAD3] lg:border-t-0' : ''
                    }`}
                  >
                    <div>
                      <p
                        className="text-[0.68rem] font-medium uppercase tracking-[0.14em] text-[#4F5E5B]"
                        style={FONT_MONO}
                      >
                        {room.index}
                      </p>
                      <h3
                        className="mt-3 text-[1.9rem] font-normal leading-[1.15] tracking-[-0.015em] text-[#0F3D3E]"
                        style={FONT_DISPLAY}
                      >
                        {room.title}
                      </h3>
                      <p className="mt-2 text-[0.9rem] leading-[1.58] text-[#4F5E5B]">
                        {room.subtitle}
                      </p>

                      <dl className="mt-7 divide-y divide-[#CEDAD3] border-t border-b border-[#CEDAD3] text-[0.86rem]">
                        <div className="py-4">
                          <dt
                            className="text-[0.66rem] font-semibold uppercase tracking-[0.12em] text-[#0F3D3E]"
                            style={FONT_MONO}
                          >
                            Manejo clínico
                          </dt>
                          <dd className="mt-1.5 leading-[1.6] text-[#4F5E5B]">
                            {room.handling}
                          </dd>
                        </div>
                        <div className="py-4">
                          <dt
                            className="text-[0.66rem] font-semibold uppercase tracking-[0.12em] text-[#0F3D3E]"
                            style={FONT_MONO}
                          >
                            Control de iluminación
                          </dt>
                          <dd className="mt-1.5 leading-[1.6] text-[#4F5E5B]">
                            {room.lighting}
                          </dd>
                        </div>
                        <div className="py-4">
                          <dt
                            className="text-[0.66rem] font-semibold uppercase tracking-[0.12em] text-[#0F3D3E]"
                            style={FONT_MONO}
                          >
                            Ritmo de consulta
                          </dt>
                          <dd className="mt-1.5 leading-[1.6] text-[#4F5E5B]">
                            {room.pacing}
                          </dd>
                        </div>
                      </dl>

                      <p className="mt-5 text-[0.82rem] leading-[1.58] text-[#0F3D3E]">
                        <span className="font-semibold">Traslado sugerido: </span>
                        <span className="text-[#4F5E5B]">{room.transportTip}</span>
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleSpeciesJumpToTriage(room.id)}
                      className="mt-7 inline-flex w-fit items-center gap-2 border-b border-[#0F3D3E] pb-1 text-[0.83rem] font-medium text-[#0F3D3E] transition-opacity hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0F3D3E]"
                    >
                      <span>{room.ctaLabel}</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </motion.article>
                ))}
              </div>
            </div>
          </section>

          {/* 5. Red de Derivación Veterinaria & Preparación Pre-Consulta */}
          <section
            id="derivaciones"
            className="scroll-mt-20 border-b border-[#CEDAD3] bg-[#EEF3F0]"
          >
            <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24">
              <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start lg:gap-14">
                {/* Left: Referral Protocol */}
                <div className="min-w-0 lg:col-span-5">
                  <p
                    className="text-[0.7rem] font-medium uppercase tracking-[0.16em] text-[#4F5E5B]"
                    style={FONT_MONO}
                  >
                    Sección 04 · Red de derivación
                  </p>
                  <h2
                    className="mt-4 text-balance text-[2rem] font-normal leading-[1.12] tracking-[-0.02em] text-[#0F3D3E] sm:text-[2.35rem]"
                    style={FONT_DISPLAY}
                  >
                    Coordinación directa con tu clínica veterinaria
                  </h2>
                  <p className="mt-3.5 text-[0.95rem] leading-[1.68] text-[#4F5E5B]">
                    Atendemos pacientes derivados de clínicas generales y especialistas en
                    Lima, manteniendo la continuidad clínica con tu médico de cabecera.
                  </p>

                  <ol className="mt-8 divide-y divide-[#CEDAD3] border-t border-b border-[#CEDAD3]">
                    {REFERRAL_STEPS.map((step) => (
                      <li key={step.code} className="flex gap-4 py-5">
                        <span
                          className="shrink-0 pt-0.5 text-[0.68rem] font-medium tracking-[0.1em] text-[#0F3D3E]"
                          style={FONT_MONO}
                        >
                          {step.code}
                        </span>
                        <div className="min-w-0">
                          <h3
                            className="text-[1.15rem] font-medium leading-[1.25] text-[#0F3D3E]"
                            style={FONT_DISPLAY}
                          >
                            {step.title}
                          </h3>
                          <p className="mt-1.5 text-[0.86rem] leading-[1.62] text-[#4F5E5B]">
                            {step.description}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ol>

                  <button
                    type="button"
                    onClick={handleStartReferralBooking}
                    className="mt-7 inline-flex items-center justify-center gap-2 border border-[#0F3D3E] bg-[#0F3D3E] px-5 py-3 text-sm font-medium text-[#FFFFFF] transition-colors hover:bg-[#FFFFFF] hover:text-[#0F3D3E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F3D3E]"
                  >
                    <span>Registrar paciente derivado</span>
                    <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                {/* Right: Pre-Visit FAQ Accordion */}
                <div className="min-w-0 lg:col-span-7">
                  <p
                    className="text-[0.7rem] font-medium uppercase tracking-[0.16em] text-[#4F5E5B]"
                    style={FONT_MONO}
                  >
                    Preparación pre-consulta · Preguntas frecuentes
                  </p>
                  <h3
                    className="mt-4 text-[1.75rem] font-normal leading-[1.18] tracking-[-0.015em] text-[#0F3D3E] sm:text-[2.05rem]"
                    style={FONT_DISPLAY}
                  >
                    Indicaciones claras antes de venir a Miraflores
                  </h3>

                  <div className="mt-8 border-t border-[#CEDAD3] bg-[#FFFFFF]">
                    {FAQ_ITEMS.map((faq) => {
                      const isOpen = openFaqId === faq.id;
                      const panelId = `faq-panel-${faq.id}`;
                      const buttonId = `faq-btn-${faq.id}`;

                      return (
                        <div key={faq.id} className="border-b border-[#CEDAD3]">
                          <h4>
                            <button
                              id={buttonId}
                              type="button"
                              aria-expanded={isOpen}
                              aria-controls={panelId}
                              onClick={() =>
                                setOpenFaqId((prev) => (prev === faq.id ? null : faq.id))
                              }
                              className="flex w-full items-center justify-between gap-4 px-5 py-5 text-left transition-colors hover:bg-[#EEF3F0]/55 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#0F3D3E] sm:px-6"
                            >
                              <span className="flex min-w-0 items-baseline gap-4">
                                <span
                                  className="hidden shrink-0 text-[0.68rem] tracking-[0.1em] text-[#4F5E5B] sm:inline"
                                  style={FONT_MONO}
                                >
                                  {faq.code}
                                </span>
                                <span
                                  className="text-[1.15rem] font-normal leading-[1.3] text-[#0F3D3E] sm:text-[1.24rem]"
                                  style={FONT_DISPLAY}
                                >
                                  {faq.question}
                                </span>
                              </span>
                              <span className="flex h-7 w-7 shrink-0 items-center justify-center border border-[#CEDAD3] text-[#0F3D3E]">
                                {isOpen ? (
                                  <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                                ) : (
                                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                                )}
                              </span>
                            </button>
                          </h4>

                          <AnimatePresence initial={false}>
                            {isOpen && (
                              <motion.div
                                id={panelId}
                                role="region"
                                aria-labelledby={buttonId}
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
                                className="overflow-hidden"
                              >
                                <p className="border-t border-[#CEDAD3]/70 px-5 pt-4 pb-6 text-[0.92rem] leading-[1.68] text-[#4F5E5B] sm:px-6 sm:pl-[4.75rem]">
                                  {faq.answer}
                                </p>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 6. Solicitud de Evaluación & Ficha Clínica de Confirmación */}
          <section
            id="evaluacion"
            className="scroll-mt-20 bg-[#FFFFFF]"
          >
            <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24">
              <div className="max-w-2xl">
                <p
                  className="text-[0.7rem] font-medium uppercase tracking-[0.16em] text-[#4F5E5B]"
                  style={FONT_MONO}
                >
                  Sección 05 · Solicitud de evaluación
                </p>
                <h2
                  className="mt-4 text-balance text-[2rem] font-normal leading-[1.12] tracking-[-0.02em] text-[#0F3D3E] sm:text-[2.6rem]"
                  style={FONT_DISPLAY}
                >
                  Prepara tu cita oftalmológica
                </h2>
                <p className="mt-3 text-[0.98rem] leading-[1.68] text-[#4F5E5B]">
                  Completa los datos básicos del paciente para emitir tu ficha de
                  confirmación y la lista de preparación previa. Si llegaste desde el
                  triaje, el motivo se carga al instante.
                </p>
              </div>

              <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-10">
                {/* Left: Evaluation Request Form */}
                <div className="min-w-0 lg:col-span-7">
                  <AnimatePresence>
                    {prefillSourceLabel && (
                      <motion.div
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
                        className={`mb-5 flex flex-wrap items-center justify-between gap-3 border px-4 py-3 text-xs ${
                          docketHasUrgency
                            ? 'border-[#C2593F] bg-[#FFFFFF] text-[#C2593F]'
                            : 'border-[#0F3D3E] bg-[#EEF3F0] text-[#0F3D3E]'
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-2 font-medium">
                          <FileText className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span className="break-words">
                            Cargado desde: {prefillSourceLabel}
                          </span>
                        </span>
                        <button
                          type="button"
                          onClick={handleClearPrefill}
                          className="shrink-0 border border-[#CEDAD3] bg-[#FFFFFF] px-3 py-1 font-medium text-[#0F3D3E] transition-colors hover:border-[#0F3D3E]"
                        >
                          Limpiar
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <form
                    onSubmit={handleSubmit}
                    noValidate
                    className="border border-[#CEDAD3] bg-[#EEF3F0] p-5 sm:p-8"
                  >
                    <fieldset>
                      <legend
                        className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-[#0F3D3E]"
                        style={FONT_MONO}
                      >
                        Especie de la mascota
                      </legend>
                      <div className="mt-2.5 grid grid-cols-3 border border-[#CEDAD3] bg-[#FFFFFF] p-1">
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
                              className={`relative px-3 py-2.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F3D3E] sm:text-sm ${
                                isSelected
                                  ? 'text-[#FFFFFF]'
                                  : 'text-[#4F5E5B] hover:text-[#0F3D3E]'
                              }`}
                            >
                              {isSelected && (
                                <motion.span
                                  layoutId="ocuvet-form-species"
                                  transition={{ type: 'spring', stiffness: 420, damping: 36 }}
                                  className="absolute inset-0 bg-[#0F3D3E]"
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
                          className="block text-xs font-semibold text-[#0F3D3E]"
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
                          className={`mt-1.5 w-full border bg-[#FFFFFF] px-3.5 py-3 text-sm text-[#0F3D3E] placeholder:text-[#4F5E5B]/70 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-[#0F3D3E] ${
                            formErrors.petName
                              ? 'border-[#C2593F]'
                              : 'border-[#CEDAD3] focus:border-[#0F3D3E]'
                          }`}
                        />
                        {formErrors.petName && (
                          <p
                            id="err-pet-name"
                            className="mt-1.5 text-xs font-medium text-[#C2593F]"
                          >
                            {formErrors.petName}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="ocuvet-guardian-name"
                          className="block text-xs font-semibold text-[#0F3D3E]"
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
                          className={`mt-1.5 w-full border bg-[#FFFFFF] px-3.5 py-3 text-sm text-[#0F3D3E] placeholder:text-[#4F5E5B]/70 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-[#0F3D3E] ${
                            formErrors.guardianName
                              ? 'border-[#C2593F]'
                              : 'border-[#CEDAD3] focus:border-[#0F3D3E]'
                          }`}
                        />
                        {formErrors.guardianName && (
                          <p
                            id="err-guardian-name"
                            className="mt-1.5 text-xs font-medium text-[#C2593F]"
                          >
                            {formErrors.guardianName}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="mt-4">
                      <label
                        htmlFor="ocuvet-phone"
                        className="block text-xs font-semibold text-[#0F3D3E]"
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
                        className={`mt-1.5 w-full border bg-[#FFFFFF] px-3.5 py-3 text-sm text-[#0F3D3E] placeholder:text-[#4F5E5B]/70 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-[#0F3D3E] ${
                          formErrors.phone
                            ? 'border-[#C2593F]'
                            : 'border-[#CEDAD3] focus:border-[#0F3D3E]'
                        }`}
                      />
                      {formErrors.phone && (
                        <p id="err-phone" className="mt-1.5 text-xs font-medium text-[#C2593F]">
                          {formErrors.phone}
                        </p>
                      )}
                    </div>

                    <fieldset className="mt-6">
                      <legend className="block text-xs font-semibold text-[#0F3D3E]">
                        Modalidad de atención
                      </legend>
                      <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                        {MODALITY_OPTIONS.map((option) => {
                          const isSelected = modality === option.id;
                          const isUrgentModality = option.id === 'prioridad';
                          const selectedClass = isUrgentModality
                            ? 'border-[#C2593F] border-t-4 border-t-[#C2593F] bg-[#FFFFFF]'
                            : 'border-[#0F3D3E] border-t-4 border-t-[#0F3D3E] bg-[#FFFFFF]';

                          return (
                            <button
                              key={option.id}
                              type="button"
                              aria-pressed={isSelected}
                              onClick={() => {
                                setModality(option.id);
                                setSubmitted(null);
                              }}
                              className={`flex flex-col items-start border p-3.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F3D3E] ${
                                isSelected
                                  ? selectedClass
                                  : 'border-[#CEDAD3] bg-[#FFFFFF]/80 hover:border-[#0F3D3E] hover:bg-[#FFFFFF]'
                              }`}
                            >
                              <span className="flex items-center gap-2">
                                <span
                                  className={`h-2 w-2 shrink-0 ${
                                    isUrgentModality
                                      ? 'bg-[#C2593F]'
                                      : option.id === 'derivacion'
                                        ? 'bg-[#0F3D3E]'
                                        : 'border border-[#4F5E5B] bg-[#EEF3F0]'
                                  }`}
                                  aria-hidden="true"
                                />
                                <span className="text-xs font-semibold text-[#0F3D3E]">
                                  {option.label}
                                </span>
                              </span>
                              <span className="mt-1.5 text-[0.75rem] leading-[1.45] text-[#4F5E5B]">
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
                          transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
                          className="overflow-hidden"
                        >
                          <div className="pt-5">
                            <label
                              htmlFor="ocuvet-referring-vet"
                              className="block text-xs font-semibold text-[#0F3D3E]"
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
                              className="mt-1.5 w-full border border-[#CEDAD3] bg-[#FFFFFF] px-3.5 py-3 text-sm text-[#0F3D3E] placeholder:text-[#4F5E5B]/70 focus:border-[#0F3D3E] focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-[#0F3D3E]"
                            />
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <div className="mt-5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <label
                          htmlFor="ocuvet-symptom-summary"
                          className="block text-xs font-semibold text-[#0F3D3E]"
                        >
                          Resumen de síntomas o motivo de consulta
                        </label>
                        <button
                          type="button"
                          onClick={() => scrollToSection('triaje')}
                          className="border-b border-[#0F3D3E] pb-0.5 text-[0.72rem] font-medium text-[#0F3D3E] transition-opacity hover:opacity-70"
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
                            setFormErrors((prev) => ({
                              ...prev,
                              symptomSummary: undefined,
                            }));
                          }
                        }}
                        placeholder="Cuenta cuándo inició el signo, si afecta uno o ambos ojos y si ya recibió gotas."
                        aria-invalid={Boolean(formErrors.symptomSummary)}
                        aria-describedby={
                          formErrors.symptomSummary ? 'err-symptom-summary' : undefined
                        }
                        className={`mt-1.5 w-full resize-y border bg-[#FFFFFF] px-3.5 py-3 text-sm leading-[1.55] text-[#0F3D3E] placeholder:text-[#4F5E5B]/70 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-[#0F3D3E] ${
                          formErrors.symptomSummary
                            ? 'border-[#C2593F]'
                            : 'border-[#CEDAD3] focus:border-[#0F3D3E]'
                        }`}
                      />
                      {formErrors.symptomSummary && (
                        <p
                          id="err-symptom-summary"
                          className="mt-1.5 text-xs font-medium text-[#C2593F]"
                        >
                          {formErrors.symptomSummary}
                        </p>
                      )}
                    </div>

                    <div className="mt-6 flex flex-col gap-3 border-t border-[#CEDAD3] pt-5 sm:flex-row sm:items-center sm:justify-between">
                      <p className="text-xs leading-[1.5] text-[#4F5E5B]">
                        Demostración interactiva: no se envían datos fuera de esta página.
                      </p>
                      <button
                        type="submit"
                        className="inline-flex shrink-0 items-center justify-center gap-2 border border-[#0F3D3E] bg-[#0F3D3E] px-6 py-3.5 text-sm font-medium text-[#FFFFFF] transition-colors hover:bg-[#FFFFFF] hover:text-[#0F3D3E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F3D3E]"
                      >
                        <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
                        <span>Generar resumen de cita</span>
                      </button>
                    </div>
                  </form>
                </div>

                {/* Right: Printed Clinical Confirmation Docket */}
                <aside className="min-w-0 lg:sticky lg:top-24 lg:col-span-5" aria-live="polite">
                  <div
                    className={`border border-t-4 bg-[#EEF3F0] ${
                      docketHasUrgency
                        ? 'border-[#C2593F]/50 border-t-[#C2593F]'
                        : 'border-[#CEDAD3] border-t-[#0F3D3E]'
                    }`}
                  >
                    <div className="border-b border-dashed border-[#CEDAD3] bg-[#FFFFFF] px-5 py-4 sm:px-6">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span
                          className="inline-flex items-center gap-2 text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-[#0F3D3E]"
                          style={FONT_MONO}
                        >
                          <span
                            className={`h-2 w-2 ${
                              submitted
                                ? 'bg-[#0F3D3E]'
                                : docketHasUrgency
                                  ? 'bg-[#C2593F]'
                                  : 'bg-[#4F5E5B]'
                            }`}
                            aria-hidden="true"
                          />
                          {submitted ? 'Comprobante de solicitud' : 'Vista previa de ficha'}
                        </span>
                        <span
                          className={`border px-2.5 py-0.5 text-[0.68rem] font-semibold ${
                            submitted
                              ? 'border-[#0F3D3E] bg-[#0F3D3E] text-[#FFFFFF]'
                              : 'border-[#CEDAD3] bg-[#EEF3F0] text-[#4F5E5B]'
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
                            initial={{ opacity: 0, y: -4 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -4 }}
                            transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
                            className="mb-5 flex items-start gap-2.5 border border-[#0F3D3E] bg-[#FFFFFF] px-4 py-3 text-xs leading-[1.58] text-[#0F3D3E]"
                          >
                            <CheckCircle2
                              className="mt-0.5 h-4 w-4 shrink-0 text-[#0F3D3E]"
                              aria-hidden="true"
                            />
                            <span>
                              Ficha generada correctamente. Revisa los datos y marca tu
                              lista previa antes de acudir a tu evaluación en Miraflores.
                            </span>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      <dl className="divide-y divide-[#CEDAD3] text-sm">
                        <div className="flex justify-between gap-4 py-2.5">
                          <dt className="text-[#4F5E5B]">Paciente</dt>
                          <dd className="text-right font-semibold text-[#0F3D3E]">
                            {(submitted?.petName ?? petName.trim()) || 'Sin indicar'} ·{' '}
                            {formSpeciesLabel}
                          </dd>
                        </div>
                        <div className="flex justify-between gap-4 py-2.5">
                          <dt className="text-[#4F5E5B]">Tutor</dt>
                          <dd className="text-right font-medium text-[#0F3D3E]">
                            {(submitted?.guardianName ?? guardianName.trim()) || 'Sin indicar'}
                          </dd>
                        </div>
                        <div className="flex justify-between gap-4 py-2.5">
                          <dt className="text-[#4F5E5B]">Contacto</dt>
                          <dd
                            className="text-right text-xs font-medium text-[#0F3D3E]"
                            style={FONT_MONO}
                          >
                            {(submitted?.phone ?? phone.trim()) || '—'}
                          </dd>
                        </div>
                        <div className="flex justify-between gap-4 py-2.5">
                          <dt className="text-[#4F5E5B]">Modalidad</dt>
                          <dd className="text-right">
                            <span
                              className={`inline-flex items-center gap-1.5 border px-2.5 py-0.5 text-xs font-medium ${
                                effectiveModality === 'prioridad'
                                  ? 'border-[#C2593F] bg-[#FFFFFF] text-[#C2593F]'
                                  : 'border-[#CEDAD3] bg-[#FFFFFF] text-[#0F3D3E]'
                              }`}
                            >
                              {formModalityObj.label}
                            </span>
                          </dd>
                        </div>
                        {(submitted?.referringVet ||
                          (modality === 'derivacion' && referringVet.trim())) && (
                          <div className="flex justify-between gap-4 py-2.5">
                            <dt className="text-[#4F5E5B]">Referente</dt>
                            <dd className="text-right font-medium text-[#0F3D3E]">
                              {submitted?.referringVet || referringVet.trim()}
                            </dd>
                          </div>
                        )}
                        {priorityContext && (
                          <div className="flex justify-between gap-4 py-2.5">
                            <dt className="text-[#4F5E5B]">Triaje asociado</dt>
                            <dd
                              className={`border px-2 py-0.5 text-right text-[0.65rem] font-semibold uppercase tracking-[0.06em] ${PRIORITY_STYLES[priorityContext].badgeClass}`}
                              style={FONT_MONO}
                            >
                              {PRIORITY_STYLES[priorityContext].badgeLabel}
                            </dd>
                          </div>
                        )}
                      </dl>

                      {(submitted?.symptomSummary || symptomSummary.trim()) && (
                        <div className="mt-4 border border-[#CEDAD3] bg-[#FFFFFF] p-3.5">
                          <p
                            className="text-[0.65rem] font-semibold uppercase tracking-[0.12em] text-[#4F5E5B]"
                            style={FONT_MONO}
                          >
                            Motivo registrado
                          </p>
                          <p className="mt-1.5 break-words text-xs leading-[1.6] text-[#0F3D3E]">
                            {submitted?.symptomSummary || symptomSummary.trim()}
                          </p>
                        </div>
                      )}

                      {/* Pre-Visit Interactive Checklist */}
                      <div className="mt-5 border-t border-dashed border-[#CEDAD3] pt-5">
                        <div className="flex items-center justify-between gap-2">
                          <p
                            className="text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-[#0F3D3E]"
                            style={FONT_MONO}
                          >
                            Lista previa a la visita
                          </p>
                          <span
                            className="border border-[#CEDAD3] bg-[#FFFFFF] px-2 py-0.5 text-[0.65rem] font-semibold text-[#0F3D3E]"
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
                                  className={`flex w-full items-start gap-2.5 border p-2.5 text-left text-xs leading-[1.5] transition-colors ${
                                    isChecked
                                      ? 'border-[#0F3D3E] bg-[#FFFFFF] text-[#0F3D3E]'
                                      : 'border-[#CEDAD3] bg-[#FFFFFF]/75 text-[#4F5E5B] hover:border-[#0F3D3E] hover:bg-[#FFFFFF]'
                                  }`}
                                >
                                  <span
                                    className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center border transition-colors ${
                                      isChecked
                                        ? 'border-[#0F3D3E] bg-[#0F3D3E] text-[#FFFFFF]'
                                        : 'border-[#CEDAD3] bg-[#EEF3F0]'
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
                        <div className="mt-5 flex flex-col gap-2.5 border-t border-[#CEDAD3] pt-5 sm:flex-row">
                          <button
                            type="button"
                            onClick={() => void handleCopySummary()}
                            className="inline-flex flex-1 items-center justify-center gap-2 border border-[#0F3D3E] bg-[#0F3D3E] px-4 py-3 text-xs font-medium text-[#FFFFFF] transition-colors hover:bg-[#FFFFFF] hover:text-[#0F3D3E]"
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
                            className="inline-flex items-center justify-center border border-[#0F3D3E] bg-[#FFFFFF] px-4 py-3 text-xs font-medium text-[#0F3D3E] transition-colors hover:bg-[#0F3D3E] hover:text-[#FFFFFF]"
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

        {/* Solid #0F3D3E Footer (pb-24 clearance for ShowcaseFloatingBar) */}
        <footer
          id="sede"
          className="scroll-mt-20 bg-[#0F3D3E] pt-16 pb-24 text-[#FFFFFF]"
        >
          <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
            <div className="grid grid-cols-1 gap-10 border-b border-[#FFFFFF]/20 pb-12 md:grid-cols-12">
              <div className="min-w-0 md:col-span-5">
                <div className="flex items-center gap-3">
                  <OcuvetOpticalMark className="h-7 w-7 shrink-0 text-[#FFFFFF]" />
                  <div className="leading-none">
                    <span
                      className="block text-[1.45rem] font-normal tracking-[-0.02em] text-[#FFFFFF]"
                      style={FONT_DISPLAY}
                    >
                      Ocuvet Oftalmología
                    </span>
                    <span
                      className="mt-1 block text-[0.62rem] uppercase tracking-[0.14em] text-[#EEF3F0]/75"
                      style={FONT_MONO}
                    >
                      Servicio Veterinario Especializado
                    </span>
                  </div>
                </div>

                <p className="mt-5 max-w-sm text-sm leading-[1.68] text-[#EEF3F0]/85">
                  Diagnóstico ocular de precisión, microcirugía corneal, párpados y
                  atención por derivación para perros, gatos y mascotas exóticas.
                </p>

                <p className="mt-6 inline-flex items-start gap-2 border border-[#FFFFFF]/25 px-3.5 py-2.5 text-xs leading-[1.5] text-[#EEF3F0]">
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Orientación referencial — no reemplaza evaluación presencial</span>
                </p>
              </div>

              <div className="min-w-0 md:col-span-4">
                <p
                  className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-[#EEF3F0]/75"
                  style={FONT_MONO}
                >
                  Sede Miraflores &amp; atención
                </p>
                <ul className="mt-4 space-y-3.5 text-sm text-[#EEF3F0]/90">
                  <li className="flex items-start gap-2.5">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Miraflores, Lima · Atención previa cita en sala tranquila</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Clock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Horario referencial: Lun–Vie 9:00–19:00 · Sáb 9:00–14:00</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <PhoneCall className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>
                      Prioridad ocular y derivaciones clínicas con coordinación directa
                    </span>
                  </li>
                </ul>
              </div>

              <div className="min-w-0 md:col-span-3">
                <p
                  className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-[#EEF3F0]/75"
                  style={FONT_MONO}
                >
                  Secciones
                </p>
                <ul className="mt-4 space-y-2.5 text-sm">
                  {NAV_LINKS.map((link) => (
                    <li key={link.id}>
                      <button
                        type="button"
                        onClick={() => scrollToSection(link.id)}
                        className="text-[#EEF3F0]/88 transition-colors hover:text-[#FFFFFF] hover:underline underline-offset-4"
                      >
                        {link.label}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-6 flex flex-col justify-between gap-2 text-xs text-[#EEF3F0]/75 sm:flex-row sm:items-center">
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
