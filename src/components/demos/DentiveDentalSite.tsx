'use client';

import React, { useMemo, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  Check,
  Clock,
  Feather,
  Hand,
  Headphones,
  MapPin,
  Menu,
  MessageSquareText,
  Minus,
  Plus,
  RotateCcw,
  Sun,
  X,
} from 'lucide-react';

type SpecialtyId =
  | 'carillas-estetica'
  | 'alineadores'
  | 'implantes'
  | 'rehabilitacion'
  | 'prevencion';

type ClinicId = 'Miraflores' | 'San Isidro';

type ShiftId = 'Mañana' | 'Mediodía' | 'Tarde';

type ComfortId =
  | 'musica'
  | 'explicacion'
  | 'senal-pausa'
  | 'sesion-60'
  | 'iluminacion'
  | 'sedacion';

interface FirstVisitStep {
  number: string;
  title: string;
  duration: string;
  summary: string;
  inRoom: string;
  takeaway: string;
}

interface SpecialtyStage {
  code: string;
  duration: string;
  title: string;
  detail: string;
}

interface Specialty {
  id: SpecialtyId;
  code: string;
  tabLabel: string;
  name: string;
  lead: string;
  duration: string;
  sessionsLabel: string;
  technology: string;
  comfortScore: string;
  comfortPercent: number;
  comfortSummary: string;
  preparation: string;
  stages: SpecialtyStage[];
}

interface ComfortPreference {
  id: ComfortId;
  label: string;
  description: string;
  shortTag: string;
  category: string;
  icon: 'headphones' | 'message' | 'hand' | 'clock' | 'sun' | 'feather';
}

interface ClinicInfo {
  id: ClinicId;
  code: string;
  shortZone: string;
  zone: string;
  hoursWeek: string;
  hoursSat: string;
  parking: string;
  note: string;
}

interface ShiftOption {
  id: ShiftId;
  range: string;
  note: string;
}

interface SpecialistProfile {
  initials: string;
  name: string;
  role: string;
  sedes: string;
  experience: string;
  focus: string;
}

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

interface BookingSubmission {
  folio: string;
  clinic: ClinicId;
  specialtyId: SpecialtyId;
  shift: ShiftId;
  fullName: string;
  phone: string;
  comfortIds: ComfortId[];
}

const HERO_IMAGE_PATH = '/images/projects/dentive-dental-boutique.webp';

const SERIF_FONT: React.CSSProperties = {
  fontFamily: 'var(--font-instrument), Georgia, serif',
};

const BODY_FONT: React.CSSProperties = {
  fontFamily: 'var(--font-dm-sans), sans-serif',
};

const MONO_FONT: React.CSSProperties = {
  fontFamily: 'var(--font-mono), monospace',
  fontVariantNumeric: 'tabular-nums',
};

const EASE_CALM: [number, number, number, number] = [0.22, 1, 0.36, 1];

const FIRST_VISIT_STEPS: FirstVisitStep[] = [
  {
    number: '01',
    title: 'Escaneo óptico sin moldes',
    duration: '15 min',
    summary:
      'Capturamos la forma exacta de tu mordida con una cámara intraoral silenciosa y ligera, sin pastas ni sensación de ahogo.',
    inRoom:
      'Conversamos sobre lo que deseas mejorar o cualquier molestia previa antes de acercar la cámara óptica.',
    takeaway: 'Modelo digital 3D en pantalla en menos de cinco minutos.',
  },
  {
    number: '02',
    title: 'Simulación visible antes de empezar',
    duration: '20 min',
    summary:
      'Revisamos contigo una vista previa calibrada con las proporciones de tu rostro para resolver dudas con total calma.',
    inRoom:
      'Ajustamos contornos, alineación o matiz junto a ti; nada avanza hasta que te sientas seguro con la propuesta.',
    takeaway: 'Capturas comparativas para evaluar con tranquilidad en casa.',
  },
  {
    number: '03',
    title: 'Presupuesto transparente por escrito',
    duration: '15 min',
    summary:
      'Entregamos un plan ordenado por etapas con tiempos estimados, honorarios cerrados y alternativas claras sin sorpresas.',
    inRoom:
      'Respondemos cada pregunta sobre sesiones, recuperación, seguros y reembolsos en lenguaje simple.',
    takeaway: 'Hoja de ruta impresa y digital sin compromiso de inicio inmediato.',
  },
  {
    number: '04',
    title: 'Control y mantenimiento guiado',
    duration: 'Seguimiento',
    summary:
      'Acompañamos tu evolución con citas puntuales y registros ópticos comparativos para conservar salud y estabilidad.',
    inRoom:
      'Definimos pausas, limpieza preventiva y revisiones breves adaptadas a tu rutina diaria en Lima.',
    takeaway: 'Calendario de cuidados sencillos y canal directo de consulta.',
  },
];

const SPECIALTIES: Specialty[] = [
  {
    id: 'carillas-estetica',
    code: 'CE',
    tabLabel: 'Carillas & Estética',
    name: 'Carillas de Porcelana & Diseño Digital',
    lead: 'Láminas ultrafinas de cerámica con textura natural y diseño de sonrisa previo sobre tu fotografía y escaneo 3D, antes de realizar cualquier cambio definitivo.',
    duration: '2 – 4 semanas',
    sessionsLabel: '4 sesiones',
    technology: 'Escáner intraoral óptico · Fotografía calibrada · Prueba estética reversible',
    comfortScore: '9.4 / 10',
    comfortPercent: 94,
    comfortSummary: 'Muy suave · anestesia focal solo si es necesaria',
    preparation: 'Acude siguiendo tu rutina habitual; puedes traer fotos donde te guste tu sonrisa.',
    stages: [
      {
        code: 'Sesión 01',
        duration: '50 min',
        title: 'Escucha, tono y escaneo 3D',
        detail:
          'Elegimos un matiz natural acorde a tus rasgos bajo luz calibrada y registramos tu sonrisa en digital.',
      },
      {
        code: 'Sesión 02',
        duration: '60 min',
        title: 'Prueba temporal en boca',
        detail:
          'Colocamos una maqueta removible sin desgaste para que te observes frente al espejo y al conversar.',
      },
      {
        code: 'Sesión 03',
        duration: '75 min',
        title: 'Preparación conservadora',
        detail:
          'Preservando tu esmalte natural, ajustamos con calma, anestesia suave y pausas cuando levantes la mano.',
      },
      {
        code: 'Sesión 04',
        duration: '90 min',
        title: 'Colocación y pulido natural',
        detail:
          'Unimos cada pieza de cerámica y verificamos tu mordida para que hablar y comer se sienta propio.',
      },
    ],
  },
  {
    id: 'alineadores',
    code: 'AL',
    tabLabel: 'Alineadores',
    name: 'Ortodoncia Invisible & Alineadores',
    lead: 'Férulas transparentes hechas a medida que se integran a tu vida diaria sin alambres, roces metálicos ni urgencias imprevistas.',
    duration: '8 – 14 meses',
    sessionsLabel: '4 etapas',
    technology: 'Simulación secuencial 3D · Termoformado de borde suave · Control comparativo',
    comfortScore: '9.3 / 10',
    comfortPercent: 93,
    comfortSummary: 'Ligera · presión suave las primeras 48 horas',
    preparation: 'Asiste después de tu cepillado normal; te entregamos estuche discreto desde el inicio.',
    stages: [
      {
        code: 'Etapa 01',
        duration: '45 min',
        title: 'Escaneo y simulación de avance',
        detail:
          'Registramos tu mordida sin moldes de yeso y observas cómo se moverán tus dientes semana a semana.',
      },
      {
        code: 'Etapa 02',
        duration: '40 min',
        title: 'Entrega de primeros alineadores',
        detail:
          'Probamos el ajuste suave junto a las encías y practicamos cómo retirarlos y limpiarlos sin esfuerzo.',
      },
      {
        code: 'Etapa 03',
        duration: '30 min',
        title: 'Seguimiento breve y puntual',
        detail:
          'Revisamos tu avance cada pocas semanas; si tienes un viaje o evento, adaptamos la entrega.',
      },
      {
        code: 'Etapa 04',
        duration: '40 min',
        title: 'Retención nocturna estable',
        detail:
          'Concluimos con contenciones transparentes ligeras para mantener la armonía lograda.',
      },
    ],
  },
  {
    id: 'implantes',
    code: 'IM',
    tabLabel: 'Implantes',
    name: 'Implantes Guiados 3D',
    lead: 'Reemplazo fijo de piezas dentales planificado digitalmente con guía quirúrgica exacta para reducir el tiempo en sillón y favorecer una recuperación serena.',
    duration: '12 – 16 semanas',
    sessionsLabel: '4 fases',
    technology: 'Tomografía CBCT · Guía quirúrgica impresa · Titanio biocompatible',
    comfortScore: '9.0 / 10',
    comfortPercent: 90,
    comfortSummary: 'Controlada · opción de sedación consciente supervisada',
    preparation: 'Si cuentas con estudios recientes puedes traerlos; coordinamos si conviene acudir acompañado.',
    stages: [
      {
        code: 'Fase 01',
        duration: '60 min',
        title: 'Diagnóstico óseo digital',
        detail:
          'Cruzamos el escaneo intraoral con la tomografía para planificar la posición milimétrica antes del día clínico.',
      },
      {
        code: 'Fase 02',
        duration: '60 min',
        title: 'Colocación mínimamente invasiva',
        detail:
          'Trabajamos con guía a medida, anestesia cuidadosa y control constante de tu comodidad.',
      },
      {
        code: 'Fase 03',
        duration: '30 min',
        title: 'Integración y controles',
        detail:
          'Acompañamos la cicatrización con citas cortas mientras llevas una solución estética temporal cómoda.',
      },
      {
        code: 'Fase 04',
        duration: '45 min',
        title: 'Corona definitiva de cerámica',
        detail:
          'Instalamos la pieza final en armonía de color y altura con el resto de tus dientes.',
      },
    ],
  },
  {
    id: 'rehabilitacion',
    code: 'RI',
    tabLabel: 'Rehabilitación',
    name: 'Rehabilitación Integral',
    lead: 'Devolvemos comodidad al masticar, descanso mandibular y estética equilibrada avanzando por etapas claras, sin citas agotadoras ni apuros.',
    duration: '6 – 12 semanas',
    sessionsLabel: '4 fases',
    technology: 'Análisis oclusal digital · Diseño por fases · Cerámicas biomiméticas',
    comfortScore: '9.1 / 10',
    comfortPercent: 91,
    comfortSummary: 'Acompañada · bloques dosificados a tu ritmo',
    preparation: 'No necesitas preparación especial; trae tus dudas y cualquier estudio previo.',
    stages: [
      {
        code: 'Fase 01',
        duration: '60 min',
        title: 'Diagnóstico sin juicios ni prisas',
        detail:
          'Escuchamos tu historia dental y realizamos un registro digital completo y silencioso.',
      },
      {
        code: 'Fase 02',
        duration: '45 min',
        title: 'Plan comprensible por prioridad',
        detail:
          'Ordenamos cada paso con tiempos honestos para que decidas cómo y cuándo avanzar.',
      },
      {
        code: 'Fase 03',
        duration: '75 min',
        title: 'Restauración gradual por zonas',
        detail:
          'Dosificamos las citas con descansos programados y tus preferencias de ambiente activadas.',
      },
      {
        code: 'Fase 04',
        duration: '50 min',
        title: 'Equilibrio final y cuidado',
        detail:
          'Confirmamos una mordida pareja y descansada al cerrar la mandíbula y fijamos controles.',
      },
    ],
  },
  {
    id: 'prevencion',
    code: 'PR',
    tabLabel: 'Prevención',
    name: 'Prevención & Profilaxis Suave',
    lead: 'Higiene clínica con aire tibio y ultrasonido de baja vibración, junto a un escaneo comparativo anual para detectar desgastes o sensibilidad a tiempo.',
    duration: '45 – 60 min',
    sessionsLabel: '1 sesión semestral',
    technology: 'Profilaxis con agua tibia · Ultrasonido suave · Archivo óptico comparativo',
    comfortScore: '9.7 / 10',
    comfortPercent: 97,
    comfortSummary: 'Muy delicada · pensada para dientes sensibles',
    preparation: 'Solo tu rutina habitual; avísanos si alguna zona presenta sensibilidad al frío.',
    stages: [
      {
        code: 'Paso 01',
        duration: '15 min',
        title: 'Revisión de encías y sensibilidad',
        detail:
          'Revisamos sin prisa cada pieza e identificamos zonas donde conviene aplicar agua tibia.',
      },
      {
        code: 'Paso 02',
        duration: '25 min',
        title: 'Limpieza ultrasónica silenciosa',
        detail:
          'Retiramos placa y pigmentación con punta fina y baja vibración, haciendo pausas cuando lo pidas.',
      },
      {
        code: 'Paso 03',
        duration: '10 min',
        title: 'Escaneo comparativo de control',
        detail:
          'Contrastamos tu registro actual con visitas anteriores para anticipar desgastes o bruxismo.',
      },
      {
        code: 'Paso 04',
        duration: '10 min',
        title: 'Pauta simple para casa',
        detail:
          'Sales con recomendaciones concretas de cepillo, pasta y frecuencia ideal de regreso.',
      },
    ],
  },
];

const COMFORT_PREFERENCES: ComfortPreference[] = [
  {
    id: 'musica',
    label: 'Música ambiental tranquila',
    description: 'Lista instrumental suave en sala, o la opción de usar tus propios audífonos.',
    shortTag: 'Audio tranquilo',
    category: 'Audio',
    icon: 'headphones',
  },
  {
    id: 'explicacion',
    label: 'Explicación paso a paso',
    description: 'Te contamos en lenguaje simple qué ocurrirá antes de iniciar cada paso.',
    shortTag: 'Paso a paso',
    category: 'Guía verbal',
    icon: 'message',
  },
  {
    id: 'senal-pausa',
    label: 'Señal manual de pausa',
    description: 'Al levantar tu mano nos detenemos de inmediato y te damos el tiempo necesario.',
    shortTag: 'Señal de pausa',
    category: 'Ritmo de pausas',
    icon: 'hand',
  },
  {
    id: 'sesion-60',
    label: 'Sesión sin apuros (60 min)',
    description: 'Reservamos un bloque extendido para conversar, descansar y avanzar sin prisa.',
    shortTag: 'Bloque de 60 min',
    category: 'Ritmo de pausas',
    icon: 'clock',
  },
  {
    id: 'iluminacion',
    label: 'Iluminación tenue regulada',
    description: 'Ajustamos la intensidad de las lámparas y ofrecemos lentes suaves para tus ojos.',
    shortTag: 'Luz regulada',
    category: 'Iluminación',
    icon: 'sun',
  },
  {
    id: 'sedacion',
    label: 'Evaluación de sedación consciente',
    description: 'Conversamos con calma sobre opciones supervisadas de relajación si sientes ansiedad.',
    shortTag: 'Sedación consciente',
    category: 'Calma clínica',
    icon: 'feather',
  },
];

const CLINICS: ClinicInfo[] = [
  {
    id: 'Miraflores',
    code: 'MF-01',
    shortZone: 'Dos de Mayo',
    zone: 'Zona Calle Dos de Mayo, Miraflores · Lima',
    hoursWeek: 'Lun – Vie · 09:00 a 19:30',
    hoursSat: 'Sáb · 09:00 a 14:00',
    parking: 'Estacionamiento público a media cuadra con acceso directo.',
    note: 'Recepción privada y atención por bloque único.',
  },
  {
    id: 'San Isidro',
    code: 'SI-02',
    shortZone: 'Camino Real',
    zone: 'Zona Av. Camino Real, San Isidro · Lima',
    hoursWeek: 'Lun – Vie · 09:00 a 19:30',
    hoursSat: 'Sáb · 09:00 a 14:00',
    parking: 'Convenio de estacionamiento cercano en zona Camino Real.',
    note: 'Salas acústicas con luz natural hacia el parque.',
  },
];

const SHIFTS: ShiftOption[] = [
  { id: 'Mañana', range: '09:00 – 12:00', note: 'Luz clara y ritmo pausado' },
  { id: 'Mediodía', range: '12:00 – 15:00', note: 'Horario intermedio tranquilo' },
  { id: 'Tarde', range: '15:00 – 19:00', note: 'Ideal al terminar la jornada' },
];

const SPECIALISTS: SpecialistProfile[] = [
  {
    initials: 'CM',
    name: 'Dra. Camila Mendoza',
    role: 'Rehabilitación Oral y Diseño Digital',
    sedes: 'Miraflores · San Isidro',
    experience: '12 años de práctica clínica',
    focus: 'Planificación 3D conservadora y armonía oclusal de larga duración.',
  },
  {
    initials: 'RS',
    name: 'Dr. Rodrigo Salazar',
    role: 'Ortodoncia Invisible y Alineadores',
    sedes: 'San Isidro',
    experience: '10 años de práctica clínica',
    focus: 'Movimientos graduales sin alambres con seguimiento digital breve.',
  },
  {
    initials: 'LP',
    name: 'Dra. Lucía Paredes',
    role: 'Estética Dental y Carillas Cerámicas',
    sedes: 'Miraflores',
    experience: '9 años de práctica clínica',
    focus: 'Láminas ultrafinas de apariencia natural y mínimo desgaste dental.',
  },
  {
    initials: 'MQ',
    name: 'Dr. Mateo Quispe',
    role: 'Implantología Guiada y Prevención',
    sedes: 'Miraflores · San Isidro',
    experience: '14 años de práctica clínica',
    focus: 'Procedimientos guiados por tomografía y manejo sereno de la ansiedad.',
  },
];

const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'seguros',
    question: '¿Trabajan con seguros dentales o reembolsos?',
    answer:
      'Sí. Emitimos boleta electrónica detallada, plan de tratamiento e informe clínico con imágenes para que tramites reembolsos con EPS o seguros privados en el Perú (Rímac, Pacífico, Mapfre y La Positiva, según las condiciones de tu póliza).',
  },
  {
    id: 'duracion-escaneo',
    question: '¿Cuánto dura el escaneo óptico 3D y causa molestias?',
    answer:
      'La captura completa toma entre cinco y diez minutos y no duele ni utiliza pastas de impresión. La cámara óptica se desplaza suavemente sobre tus dientes; si necesitas descansar en cualquier momento, solo levantas la mano y pausamos.',
  },
  {
    id: 'horarios-sedes',
    question: '¿Cuál es la diferencia de horarios entre Miraflores y San Isidro?',
    answer:
      'Ambas sedes atienden de lunes a viernes de 09:00 a 19:30 y sábados de 09:00 a 14:00, siempre bajo cita previa para evitar salas llenas. La sede Miraflores (Dos de Mayo) suele concentrar turnos de tarde; San Isidro (Camino Real) ofrece mayor disponibilidad en las mañanas.',
  },
  {
    id: 'estacionamiento',
    question: '¿Cuentan con estacionamiento cerca de cada sede?',
    answer:
      'En Miraflores hay playa de estacionamiento público a media cuadra de la zona Dos de Mayo con fácil ingreso peatonal. En San Isidro trabajamos con estacionamientos cercanos en la zona Camino Real; al confirmar tu cita te enviamos la referencia exacta.',
  },
  {
    id: 'ansiedad',
    question: 'Hace tiempo que no voy al dentista por miedo, ¿cómo me reciben?',
    answer:
      'Tu primera cita es exclusivamente conversacional y diagnóstica: no iniciamos ningún procedimiento ese día salvo que tú lo solicites. Puedes activar previamente tu protocolo de confort —luz regulada, música, explicación paso a paso y pausas libres— para avanzar a tu ritmo.',
  },
];

function ComfortIcon({
  name,
  className,
}: {
  name: ComfortPreference['icon'];
  className?: string;
}) {
  switch (name) {
    case 'headphones':
      return <Headphones className={className} strokeWidth={1.6} />;
    case 'message':
      return <MessageSquareText className={className} strokeWidth={1.6} />;
    case 'hand':
      return <Hand className={className} strokeWidth={1.6} />;
    case 'clock':
      return <Clock className={className} strokeWidth={1.6} />;
    case 'sun':
      return <Sun className={className} strokeWidth={1.6} />;
    case 'feather':
      return <Feather className={className} strokeWidth={1.6} />;
  }
}

function buildDeterministicFolio(
  clinic: ClinicId,
  specialtyCode: string,
  shift: ShiftId,
  fullName: string,
  phone: string,
  comfortCount: number
): string {
  const clinicCode = clinic === 'Miraflores' ? 'MF' : 'SI';
  const shiftCode = shift === 'Mañana' ? 'AM' : shift === 'Mediodía' ? 'MD' : 'PM';
  const seed = `${clinic}-${specialtyCode}-${shift}-${fullName.trim().toLowerCase()}-${phone.replace(/\D/g, '')}-${comfortCount}`;
  let checksum = 217;
  for (let i = 0; i < seed.length; i += 1) {
    checksum = (checksum * 31 + seed.charCodeAt(i)) % 900;
  }
  const numeric = String(checksum + 100);
  return `DTV-${clinicCode}${specialtyCode}-${shiftCode}${numeric}`;
}

export function DentiveDentalSite() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [activeVisitIndex, setActiveVisitIndex] = useState<number>(0);
  const [activeSpecialtyId, setActiveSpecialtyId] = useState<SpecialtyId>('carillas-estetica');
  const [selectedComfortIds, setSelectedComfortIds] = useState<ComfortId[]>([
    'explicacion',
    'senal-pausa',
  ]);
  const [openFaqId, setOpenFaqId] = useState<string>(FAQ_ITEMS[0].id);
  const [clinic, setClinic] = useState<ClinicId>('Miraflores');
  const [shift, setShift] = useState<ShiftId>('Mañana');
  const [fullName, setFullName] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [formError, setFormError] = useState<string>('');
  const [submission, setSubmission] = useState<BookingSubmission | null>(null);

  const activeVisitStep = FIRST_VISIT_STEPS[activeVisitIndex] ?? FIRST_VISIT_STEPS[0];

  const activeSpecialty = useMemo<Specialty>(
    () => SPECIALTIES.find((item) => item.id === activeSpecialtyId) ?? SPECIALTIES[0],
    [activeSpecialtyId]
  );

  const selectedPreferences = useMemo<ComfortPreference[]>(
    () => COMFORT_PREFERENCES.filter((pref) => selectedComfortIds.includes(pref.id)),
    [selectedComfortIds]
  );

  const activeClinicInfo = useMemo<ClinicInfo>(
    () => CLINICS.find((item) => item.id === clinic) ?? CLINICS[0],
    [clinic]
  );

  const activeShiftOption = useMemo<ShiftOption>(
    () => SHIFTS.find((item) => item.id === shift) ?? SHIFTS[0],
    [shift]
  );

  const submittedSpecialty = useMemo<Specialty | null>(() => {
    if (!submission) return null;
    return SPECIALTIES.find((item) => item.id === submission.specialtyId) ?? SPECIALTIES[0];
  }, [submission]);

  const submittedClinicInfo = useMemo<ClinicInfo | null>(() => {
    if (!submission) return null;
    return CLINICS.find((item) => item.id === submission.clinic) ?? CLINICS[0];
  }, [submission]);

  const submittedShiftOption = useMemo<ShiftOption | null>(() => {
    if (!submission) return null;
    return SHIFTS.find((item) => item.id === submission.shift) ?? SHIFTS[0];
  }, [submission]);

  const submittedPreferences = useMemo<ComfortPreference[]>(() => {
    if (!submission) return [];
    return COMFORT_PREFERENCES.filter((pref) => submission.comfortIds.includes(pref.id));
  }, [submission]);

  function handleSelectSpecialty(id: SpecialtyId) {
    setActiveSpecialtyId(id);
    if (submission) {
      setSubmission(null);
    }
  }

  function handleToggleComfort(id: ComfortId) {
    setSelectedComfortIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function handleJumpToSection(sectionId: string) {
    setMobileMenuOpen(false);
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function handlePreselectSpecialtyAndBook(id: SpecialtyId) {
    setActiveSpecialtyId(id);
    setSubmission(null);
    handleJumpToSection('agenda');
  }

  function handleSelectClinicAndBook(nextClinic: ClinicId) {
    setClinic(nextClinic);
    setSubmission(null);
    handleJumpToSection('agenda');
  }

  function handleBookingSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedName = fullName.trim();
    const cleanDigits = phone.replace(/\D/g, '');

    if (trimmedName.length < 2) {
      setFormError('Por favor ingresa tu nombre para preparar tu folio de bienvenida.');
      return;
    }
    if (cleanDigits.length < 7) {
      setFormError('Ingresa un número de WhatsApp o teléfono válido (mínimo 7 dígitos).');
      return;
    }

    setFormError('');
    const folio = buildDeterministicFolio(
      clinic,
      activeSpecialty.code,
      shift,
      trimmedName,
      phone,
      selectedComfortIds.length
    );

    setSubmission({
      folio,
      clinic,
      specialtyId: activeSpecialty.id,
      shift,
      fullName: trimmedName,
      phone: phone.trim(),
      comfortIds: [...selectedComfortIds],
    });
  }

  const submittedFirstName = submission ? submission.fullName.split(/\s+/)[0] : '';

  const navLinks = [
    { id: 'recorrido', label: 'Recorrido' },
    { id: 'especialidades', label: 'Especialidades' },
    { id: 'confort', label: 'Confort' },
    { id: 'equipo', label: 'Equipo' },
    { id: 'agenda', label: 'Agenda' },
  ];

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="min-h-screen w-full overflow-x-clip bg-[#FFFFFF] text-[#1E252B] selection:bg-[#4A6B65] selection:text-[#FFFFFF]"
        style={BODY_FONT}
      >
        {/* HEADER */}
        <header className="sticky top-0 z-40 border-b border-[#D5CFC5] bg-[#FFFFFF]">
          <div className="mx-auto flex h-[72px] max-w-[1320px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-12">
            <a
              href="#inicio"
              onClick={(e) => {
                e.preventDefault();
                handleJumpToSection('inicio');
              }}
              className="flex min-w-0 items-baseline gap-2.5 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#4A6B65] focus-visible:ring-offset-4 focus-visible:ring-offset-[#FFFFFF]"
              aria-label="Dentive, ir al inicio"
            >
              <span
                className="whitespace-nowrap text-[28px] leading-none tracking-[-0.01em] text-[#1E252B]"
                style={SERIF_FONT}
              >
                Dentive
              </span>
              <span
                className="hidden whitespace-nowrap text-[10px] tracking-[0.16em] text-[#61686D] uppercase sm:inline"
                style={MONO_FONT}
              >
                Lima
              </span>
            </a>

            <nav className="hidden items-center gap-7 lg:flex" aria-label="Navegación principal">
              {navLinks.map((link) => (
                <a
                  key={link.id}
                  href={`#${link.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleJumpToSection(link.id);
                  }}
                  className="whitespace-nowrap text-[13.5px] text-[#61686D] transition-colors hover:text-[#1E252B] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#4A6B65] focus-visible:ring-offset-4 focus-visible:ring-offset-[#FFFFFF]"
                >
                  {link.label}
                </a>
              ))}
            </nav>

            <div className="flex shrink-0 items-center gap-3">
              <button
                type="button"
                onClick={() => handleJumpToSection('agenda')}
                className="hidden min-h-[42px] cursor-pointer items-center justify-center whitespace-nowrap bg-[#1E252B] px-5 py-2 text-[13px] font-medium tracking-[0.02em] text-[#FFFFFF] transition-colors hover:bg-[#4A6B65] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A6B65] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFFFFF] sm:inline-flex"
              >
                Agendar
              </button>

              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-expanded={mobileMenuOpen}
                aria-controls="dentive-mobile-nav"
                aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center border border-[#D5CFC5] bg-[#FFFFFF] text-[#1E252B] transition-colors hover:border-[#1E252B] lg:hidden"
              >
                {mobileMenuOpen ? (
                  <X className="h-4 w-4" strokeWidth={1.6} />
                ) : (
                  <Menu className="h-4 w-4" strokeWidth={1.6} />
                )}
              </button>
            </div>
          </div>

          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.div
                id="dentive-mobile-nav"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.24, ease: EASE_CALM }}
                className="overflow-hidden border-t border-[#D5CFC5] bg-[#FFFFFF] lg:hidden"
              >
                <div className="px-5 pb-6 pt-2">
                  <div className="flex flex-col divide-y divide-[#D5CFC5]">
                    {navLinks.map((link, idx) => (
                      <a
                        key={link.id}
                        href={`#${link.id}`}
                        onClick={(e) => {
                          e.preventDefault();
                          handleJumpToSection(link.id);
                        }}
                        className="flex items-center justify-between py-3.5 text-[14.5px] text-[#1E252B]"
                      >
                        <span className="flex items-baseline gap-3">
                          <span
                            className="text-[11px] text-[#4A6B65]"
                            style={MONO_FONT}
                          >
                            0{idx + 1}
                          </span>
                          <span>{link.label}</span>
                        </span>
                        <ArrowRight className="h-3.5 w-3.5 text-[#61686D]" strokeWidth={1.5} />
                      </a>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleJumpToSection('agenda')}
                    className="mt-5 flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 bg-[#1E252B] px-5 py-3 text-[13.5px] font-medium text-[#FFFFFF] transition-colors hover:bg-[#4A6B65]"
                  >
                    <span>Agendar diagnóstico 3D</span>
                    <ArrowRight className="h-4 w-4" strokeWidth={1.6} />
                  </button>

                  <p
                    className="mt-4 text-[10.5px] tracking-[0.14em] text-[#61686D] uppercase"
                    style={MONO_FONT}
                  >
                    Miraflores · San Isidro, Lima
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </header>

        <main>
          {/* 1. CENTERED EDITORIAL PORCELAIN STATEMENT + ARCHITECTURAL RECEPTION BAND */}
          <section
            id="inicio"
            className="scroll-mt-20 border-b border-[#D5CFC5] bg-[#FFFFFF] pb-14 pt-14 sm:pb-20 sm:pt-20 lg:pb-24 lg:pt-24"
          >
            <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, ease: EASE_CALM }}
                className="mx-auto max-w-4xl text-center"
              >
                <p
                  className="text-[11px] tracking-[0.18em] text-[#4A6B65] uppercase"
                  style={MONO_FONT}
                >
                  Miraflores &amp; San Isidro · Odontología digital
                </p>

                <h1
                  className="mx-auto mt-5 max-w-[19ch] text-[clamp(2.55rem,5.2vw,4.75rem)] leading-[1.06] font-normal tracking-[-0.015em] text-[#1E252B]"
                  style={SERIF_FONT}
                >
                  Odontología digital pensada para quitarle el miedo al dentista.
                </h1>

                <p className="mx-auto mt-6 max-w-2xl text-[15.5px] leading-[1.68] text-[#61686D] sm:text-[17px]">
                  Escaneo óptico sin moldes, simulación visible antes de empezar y salas tranquilas
                  en Lima donde tú decides el ritmo de cada visita.
                </p>

                <div className="mt-9 flex flex-wrap items-center justify-center gap-6">
                  <button
                    type="button"
                    onClick={() => handleJumpToSection('agenda')}
                    className="inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-2.5 bg-[#1E252B] px-7 py-3 text-[14px] font-medium text-[#FFFFFF] transition-colors hover:bg-[#4A6B65] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A6B65] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFFFFF]"
                  >
                    <span>Agendar diagnóstico 3D</span>
                    <ArrowRight className="h-4 w-4" strokeWidth={1.6} />
                  </button>

                  <a
                    href="#recorrido"
                    onClick={(e) => {
                      e.preventDefault();
                      handleJumpToSection('recorrido');
                    }}
                    className="inline-flex min-h-[44px] items-center text-[14px] font-medium text-[#1E252B] underline decoration-[#D5CFC5] underline-offset-8 transition-colors hover:decoration-[#1E252B] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#4A6B65] focus-visible:ring-offset-4 focus-visible:ring-offset-[#FFFFFF]"
                  >
                    Explorar recorrido
                  </a>
                </div>
              </motion.div>
            </div>

            {/* Wide unobstructed architectural reception photograph */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.1, ease: EASE_CALM }}
              className="mx-auto mt-12 max-w-[1320px] px-5 sm:mt-16 sm:px-8 lg:px-12"
            >
              <div className="aspect-[21/9] w-full overflow-hidden bg-[#EDEAE4] md:aspect-[16/7]">
                <img
                  src={HERO_IMAGE_PATH}
                  alt="Recepción arquitectónica en piedra travertino, madera acanalada y luz natural de Dentive en Lima"
                  className="h-full w-full object-cover object-[50%_58%]"
                />
              </div>

              {/* Crisp flat 2-sede hairline strip */}
              <div className="mt-8 grid grid-cols-1 border-t border-[#D5CFC5] pt-6 sm:grid-cols-2 sm:divide-x sm:divide-[#D5CFC5]">
                <div className="flex min-w-0 flex-col gap-1 pb-5 sm:pb-0 sm:pr-8">
                  <p className="text-[14.5px] font-medium text-[#1E252B]">
                    Sede 01 · Miraflores — Zona Dos de Mayo
                  </p>
                  <p
                    className="text-[11.5px] tracking-[0.04em] text-[#61686D]"
                    style={MONO_FONT}
                  >
                    MF-01 · Lun – Vie 09:00 a 19:30 · Sáb 09:00 a 14:00
                  </p>
                </div>

                <div className="flex min-w-0 flex-col gap-1 border-t border-[#D5CFC5] pt-5 sm:border-t-0 sm:pl-8 sm:pt-0">
                  <p className="text-[14.5px] font-medium text-[#1E252B]">
                    Sede 02 · San Isidro — Zona Camino Real
                  </p>
                  <p
                    className="text-[11.5px] tracking-[0.04em] text-[#61686D]"
                    style={MONO_FONT}
                  >
                    SI-02 · Lun – Vie 09:00 a 19:30 · Sáb 09:00 a 14:00
                  </p>
                </div>
              </div>
            </motion.div>
          </section>

          {/* 2. RECORRIDO DE PRIMERA VISITA */}
          <section
            id="recorrido"
            className="scroll-mt-20 border-b border-[#D5CFC5] bg-[#EDEAE4] py-20 sm:py-24 lg:py-28"
          >
            <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
              <div className="grid grid-cols-1 items-end gap-6 lg:grid-cols-12">
                <div className="min-w-0 lg:col-span-7">
                  <p
                    className="text-[11px] tracking-[0.18em] text-[#4A6B65] uppercase"
                    style={MONO_FONT}
                  >
                    01 · Primera visita
                  </p>
                  <h2
                    className="mt-3 text-[clamp(2.1rem,3.9vw,3.35rem)] leading-[1.08] font-normal tracking-[-0.015em] text-[#1E252B]"
                    style={SERIF_FONT}
                  >
                    Cuatro pasos claros antes de iniciar cualquier tratamiento
                  </h2>
                </div>
                <p className="max-w-[44ch] text-[15px] leading-[1.68] text-[#61686D] lg:col-span-5 lg:justify-self-end">
                  Sin sorpresas ni presiones. Selecciona cada etapa para conocer qué ocurre en sala
                  y qué información te llevas ese mismo día.
                </p>
              </div>

              {/* 4 Horizontal clinical steps */}
              <div
                className="mt-12 grid grid-cols-1 border-t border-[#D5CFC5] sm:grid-cols-2 lg:grid-cols-4"
                role="group"
                aria-label="Pasos de la primera visita"
              >
                {FIRST_VISIT_STEPS.map((step, index) => {
                  const isActive = index === activeVisitIndex;
                  return (
                    <button
                      key={step.number}
                      type="button"
                      onClick={() => setActiveVisitIndex(index)}
                      aria-pressed={isActive}
                      className={`group flex min-w-0 cursor-pointer flex-col justify-between border-b border-[#D5CFC5] py-7 text-left transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-[#4A6B65] sm:px-6 lg:border-b-0 lg:px-6 lg:first:pl-0 lg:last:pr-0 ${
                        index % 2 === 1 ? 'sm:border-l sm:border-[#D5CFC5]' : ''
                      } ${index > 0 ? 'lg:border-l lg:border-[#D5CFC5]' : ''} ${
                        isActive ? 'bg-[#FFFFFF]/0' : ''
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-3">
                          <span
                            className={`text-[12px] tracking-[0.14em] uppercase transition-colors ${
                              isActive ? 'text-[#4A6B65]' : 'text-[#61686D]'
                            }`}
                            style={MONO_FONT}
                          >
                            {step.number}
                          </span>
                          <span
                            className={`text-[11px] tracking-[0.06em] ${
                              isActive ? 'text-[#1E252B]' : 'text-[#61686D]'
                            }`}
                            style={MONO_FONT}
                          >
                            {step.duration}
                          </span>
                        </div>

                        <div
                          className={`mt-3 h-[2px] w-full transition-colors ${
                            isActive ? 'bg-[#4A6B65]' : 'bg-[#D5CFC5] group-hover:bg-[#61686D]'
                          }`}
                          aria-hidden="true"
                        />

                        <h3
                          className="mt-6 text-[25px] leading-[1.16] font-normal text-[#1E252B]"
                          style={SERIF_FONT}
                        >
                          {step.title}
                        </h3>

                        <p className="mt-3 text-[14px] leading-[1.65] text-[#61686D]">
                          {step.summary}
                        </p>
                      </div>

                      <p
                        className={`mt-6 text-[11px] tracking-[0.12em] uppercase transition-colors ${
                          isActive ? 'text-[#4A6B65]' : 'text-[#61686D]'
                        }`}
                        style={MONO_FONT}
                      >
                        {isActive ? 'Etapa seleccionada' : 'Ver detalle'}
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* Active step detail dossier */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeVisitStep.number}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.22, ease: EASE_CALM }}
                  className="mt-8 grid grid-cols-1 gap-6 border border-[#D5CFC5] bg-[#FFFFFF] p-6 sm:p-8 lg:grid-cols-12 lg:items-center lg:gap-10"
                >
                  <div className="min-w-0 lg:col-span-5">
                    <p
                      className="text-[11px] tracking-[0.16em] text-[#4A6B65] uppercase"
                      style={MONO_FONT}
                    >
                      Paso {activeVisitStep.number} · Qué ocurre en sala
                    </p>
                    <p className="mt-2.5 text-[14.5px] leading-[1.65] text-[#1E252B]">
                      {activeVisitStep.inRoom}
                    </p>
                  </div>

                  <div className="min-w-0 border-t border-[#D5CFC5] pt-5 lg:col-span-4 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
                    <p
                      className="text-[11px] tracking-[0.16em] text-[#61686D] uppercase"
                      style={MONO_FONT}
                    >
                      Qué te llevas
                    </p>
                    <p className="mt-2.5 text-[14.5px] leading-[1.65] text-[#61686D]">
                      {activeVisitStep.takeaway}
                    </p>
                  </div>

                  <div className="lg:col-span-3 lg:justify-self-end">
                    <button
                      type="button"
                      onClick={() => handleJumpToSection('agenda')}
                      className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 bg-[#1E252B] px-5 py-3 text-[13.5px] font-medium text-[#FFFFFF] transition-colors hover:bg-[#4A6B65] lg:w-auto"
                    >
                      <span>Agendar primera visita</span>
                      <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.6} />
                    </button>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </section>

          {/* 3. ESPECIALIDADES CLÍNICAS */}
          <section
            id="especialidades"
            className="scroll-mt-20 border-b border-[#D5CFC5] bg-[#FFFFFF] py-20 sm:py-24 lg:py-28"
          >
            <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
              <div className="grid grid-cols-1 items-end gap-6 lg:grid-cols-12">
                <div className="min-w-0 lg:col-span-7">
                  <p
                    className="text-[11px] tracking-[0.18em] text-[#4A6B65] uppercase"
                    style={MONO_FONT}
                  >
                    02 · Especialidades clínicas
                  </p>
                  <h2
                    className="mt-3 text-[clamp(2.1rem,3.9vw,3.35rem)] leading-[1.08] font-normal tracking-[-0.015em] text-[#1E252B]"
                    style={SERIF_FONT}
                  >
                    Tratamientos diseñados para durar y sentirse propios
                  </h2>
                </div>
                <p className="max-w-[44ch] text-[15px] leading-[1.68] text-[#61686D] lg:col-span-5 lg:justify-self-end">
                  Consulta duración estimada, sesiones, tecnología empleada y cómo preparamos tu
                  comodidad antes de agendar.
                </p>
              </div>

              {/* 5 Interactive Underline Tabs */}
              <div className="mt-12 overflow-x-auto border-b border-[#D5CFC5]">
                <div
                  role="tablist"
                  aria-label="Especialidades clínicas"
                  className="flex min-w-max items-center gap-7 sm:gap-10"
                >
                  {SPECIALTIES.map((spec) => {
                    const isActive = spec.id === activeSpecialty.id;
                    return (
                      <button
                        key={spec.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => handleSelectSpecialty(spec.id)}
                        className={`relative cursor-pointer whitespace-nowrap pb-4 text-[14.5px] transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#4A6B65] focus-visible:ring-offset-4 focus-visible:ring-offset-[#FFFFFF] ${
                          isActive
                            ? 'font-medium text-[#1E252B]'
                            : 'text-[#61686D] hover:text-[#1E252B]'
                        }`}
                      >
                        {spec.tabLabel}
                        {isActive && (
                          <motion.span
                            layoutId="dentive-specialty-underline"
                            transition={{ type: 'spring', stiffness: 380, damping: 34 }}
                            className="absolute inset-x-0 bottom-0 h-[2px] bg-[#4A6B65]"
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Flat #EDEAE4 detail panel */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeSpecialty.id}
                  role="tabpanel"
                  aria-label={activeSpecialty.name}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25, ease: EASE_CALM }}
                  className="mt-8 grid grid-cols-1 gap-10 border border-[#D5CFC5] bg-[#EDEAE4] p-6 sm:p-10 lg:grid-cols-12 lg:gap-12 lg:p-12"
                >
                  {/* Left overview + stages */}
                  <div className="min-w-0 lg:col-span-7">
                    <p
                      className="text-[11px] tracking-[0.16em] text-[#4A6B65] uppercase"
                      style={MONO_FONT}
                    >
                      Especialidad · {activeSpecialty.code}
                    </p>
                    <h3
                      className="mt-2.5 text-[clamp(1.9rem,3.2vw,2.65rem)] leading-[1.1] font-normal text-[#1E252B]"
                      style={SERIF_FONT}
                    >
                      {activeSpecialty.name}
                    </h3>
                    <p className="mt-4 max-w-[58ch] text-[15px] leading-[1.7] text-[#61686D]">
                      {activeSpecialty.lead}
                    </p>

                    <div className="mt-8 border-t border-[#D5CFC5]">
                      {activeSpecialty.stages.map((stage) => (
                        <div
                          key={stage.code}
                          className="grid grid-cols-1 gap-2 border-b border-[#D5CFC5] py-4 sm:grid-cols-12 sm:gap-4"
                        >
                          <div className="flex items-baseline justify-between gap-2 sm:col-span-3 sm:block">
                            <p
                              className="text-[11px] tracking-[0.12em] text-[#4A6B65] uppercase"
                              style={MONO_FONT}
                            >
                              {stage.code}
                            </p>
                            <p
                              className="text-[11.5px] text-[#61686D] sm:mt-0.5"
                              style={MONO_FONT}
                            >
                              {stage.duration}
                            </p>
                          </div>
                          <div className="min-w-0 sm:col-span-9">
                            <p className="text-[14.5px] font-medium text-[#1E252B]">
                              {stage.title}
                            </p>
                            <p className="mt-1 text-[13.5px] leading-[1.6] text-[#61686D]">
                              {stage.detail}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Right tabular clinical specs */}
                  <div className="flex min-w-0 flex-col justify-between lg:col-span-5 lg:border-l lg:border-[#D5CFC5] lg:pl-10">
                    <dl className="space-y-6">
                      <div className="border-b border-[#D5CFC5] pb-5">
                        <dt
                          className="text-[10.5px] tracking-[0.16em] text-[#61686D] uppercase"
                          style={MONO_FONT}
                        >
                          Duración estimada
                        </dt>
                        <dd
                          className="mt-2 text-[22px] text-[#1E252B]"
                          style={MONO_FONT}
                        >
                          {activeSpecialty.duration}
                        </dd>
                      </div>

                      <div className="border-b border-[#D5CFC5] pb-5">
                        <dt
                          className="text-[10.5px] tracking-[0.16em] text-[#61686D] uppercase"
                          style={MONO_FONT}
                        >
                          Sesiones orientativas
                        </dt>
                        <dd
                          className="mt-2 text-[22px] text-[#1E252B]"
                          style={MONO_FONT}
                        >
                          {activeSpecialty.sessionsLabel}
                        </dd>
                      </div>

                      <div className="border-b border-[#D5CFC5] pb-5">
                        <dt
                          className="text-[10.5px] tracking-[0.16em] text-[#61686D] uppercase"
                          style={MONO_FONT}
                        >
                          Tecnología empleada
                        </dt>
                        <dd className="mt-2 text-[14.5px] leading-[1.6] text-[#1E252B]">
                          {activeSpecialty.technology}
                        </dd>
                      </div>

                      <div className="border-b border-[#D5CFC5] pb-5">
                        <div className="flex items-baseline justify-between gap-2">
                          <dt
                            className="text-[10.5px] tracking-[0.16em] text-[#61686D] uppercase"
                            style={MONO_FONT}
                          >
                            Índice de confort
                          </dt>
                          <span
                            className="text-[12px] font-medium text-[#4A6B65]"
                            style={MONO_FONT}
                          >
                            {activeSpecialty.comfortScore}
                          </span>
                        </div>
                        <div className="mt-3 h-[4px] w-full bg-[#D5CFC5]">
                          <motion.div
                            className="h-full origin-left bg-[#4A6B65]"
                            initial={false}
                            animate={{ scaleX: activeSpecialty.comfortPercent / 100 }}
                            transition={{ duration: 0.4, ease: EASE_CALM }}
                          />
                        </div>
                        <p className="mt-2 text-[13px] text-[#61686D]">
                          {activeSpecialty.comfortSummary}
                        </p>
                      </div>

                      <div>
                        <dt
                          className="text-[10.5px] tracking-[0.16em] text-[#61686D] uppercase"
                          style={MONO_FONT}
                        >
                          Preparación previa
                        </dt>
                        <dd className="mt-2 text-[13.5px] leading-[1.6] text-[#61686D]">
                          {activeSpecialty.preparation}
                        </dd>
                      </div>
                    </dl>

                    <div className="mt-8 space-y-3 pt-4">
                      <button
                        type="button"
                        onClick={() => handlePreselectSpecialtyAndBook(activeSpecialty.id)}
                        className="flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 bg-[#1E252B] px-6 py-3 text-[13.5px] font-medium text-[#FFFFFF] transition-colors hover:bg-[#4A6B65]"
                      >
                        <span>Preseleccionar en agenda</span>
                        <ArrowRight className="h-4 w-4" strokeWidth={1.6} />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleJumpToSection('confort')}
                        className="w-full cursor-pointer py-2 text-center text-[13px] text-[#61686D] underline decoration-[#D5CFC5] underline-offset-4 transition-colors hover:text-[#1E252B] hover:decoration-[#1E252B]"
                      >
                        Personalizar protocolo de confort
                      </button>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </section>

          {/* 4. PROTOCOLO DE CONFORT & BAJA ANSIEDAD */}
          <section
            id="confort"
            className="scroll-mt-20 border-b border-[#D5CFC5] bg-[#EDEAE4] py-20 sm:py-24 lg:py-28"
          >
            <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
              <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
                {/* Left comfort controls */}
                <div className="min-w-0 lg:col-span-7">
                  <p
                    className="text-[11px] tracking-[0.18em] text-[#4A6B65] uppercase"
                    style={MONO_FONT}
                  >
                    03 · Protocolo de confort y baja ansiedad
                  </p>
                  <h2
                    className="mt-3 text-[clamp(2.1rem,3.8vw,3.25rem)] leading-[1.08] font-normal tracking-[-0.015em] text-[#1E252B]"
                    style={SERIF_FONT}
                  >
                    Tú eliges cómo se siente tu consulta
                  </h2>
                  <p className="mt-4 max-w-[54ch] text-[15px] leading-[1.7] text-[#61686D]">
                    Activa tus preferencias de iluminación, audio, ritmo de pausas y explicación
                    paso a paso. Todo queda adjunto automáticamente a tu reserva en Lima.
                  </p>

                  {/* Preset strip */}
                  <div className="mt-7 flex flex-wrap items-center gap-2.5 border-b border-[#D5CFC5] pb-5">
                    <span
                      className="mr-1 text-[10.5px] tracking-[0.14em] text-[#61686D] uppercase"
                      style={MONO_FONT}
                    >
                      Perfiles rápidos:
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedComfortIds(['explicacion', 'senal-pausa'])}
                      className="cursor-pointer border border-[#D5CFC5] bg-[#FFFFFF] px-3.5 py-2 text-[12.5px] text-[#1E252B] transition-colors hover:border-[#4A6B65] hover:text-[#4A6B65]"
                    >
                      Solo lo esencial
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedComfortIds([
                          'musica',
                          'explicacion',
                          'senal-pausa',
                          'sesion-60',
                          'iluminacion',
                        ])
                      }
                      className="cursor-pointer border border-[#4A6B65] bg-[#4A6B65] px-3.5 py-2 text-[12.5px] text-[#FFFFFF] transition-colors hover:bg-[#1E252B] hover:border-[#1E252B]"
                    >
                      Calma reforzada
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedComfortIds([])}
                      className="cursor-pointer border border-transparent px-3 py-2 text-[12.5px] text-[#61686D] transition-colors hover:border-[#D5CFC5] hover:text-[#1E252B]"
                    >
                      Limpiar
                    </button>
                  </div>

                  {/* 6 Flat crisp porcelain toggle cards */}
                  <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {COMFORT_PREFERENCES.map((pref) => {
                      const isSelected = selectedComfortIds.includes(pref.id);
                      return (
                        <button
                          key={pref.id}
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() => handleToggleComfort(pref.id)}
                          className={`group flex min-w-0 cursor-pointer flex-col justify-between border bg-[#FFFFFF] p-5 text-left transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#4A6B65] ${
                            isSelected
                              ? 'border-[#4A6B65]'
                              : 'border-[#D5CFC5] hover:border-[#61686D]'
                          }`}
                        >
                          <div className="flex w-full items-center justify-between gap-3">
                            <span
                              className={`inline-flex h-9 w-9 shrink-0 items-center justify-center border transition-colors ${
                                isSelected
                                  ? 'border-[#4A6B65] bg-[#4A6B65] text-[#FFFFFF]'
                                  : 'border-[#D5CFC5] bg-[#EDEAE4] text-[#61686D] group-hover:text-[#1E252B]'
                              }`}
                            >
                              <ComfortIcon name={pref.icon} className="h-[17px] w-[17px]" />
                            </span>

                            <span
                              className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border p-0.5 transition-colors ${
                                isSelected
                                  ? 'border-[#4A6B65] bg-[#4A6B65]'
                                  : 'border-[#D5CFC5] bg-[#EDEAE4]'
                              }`}
                              aria-hidden="true"
                            >
                              <motion.span
                                layout
                                transition={{ type: 'spring', stiffness: 500, damping: 34 }}
                                className={`h-4 w-4 rounded-full ${
                                  isSelected
                                    ? 'ml-auto bg-[#FFFFFF]'
                                    : 'mr-auto bg-[#61686D]'
                                }`}
                              />
                            </span>
                          </div>

                          <div className="mt-5">
                            <p
                              className={`text-[10.5px] tracking-[0.14em] uppercase ${
                                isSelected ? 'text-[#4A6B65]' : 'text-[#61686D]'
                              }`}
                              style={MONO_FONT}
                            >
                              {pref.category} · {isSelected ? 'Activo' : 'Opcional'}
                            </p>
                            <p className="mt-1.5 text-[15.5px] font-medium leading-snug text-[#1E252B]">
                              {pref.label}
                            </p>
                            <p className="mt-1.5 text-[13.5px] leading-[1.6] text-[#61686D]">
                              {pref.description}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Right sticky porcelain dossier */}
                <aside
                  aria-label="Resumen de preferencias de confort"
                  className="min-w-0 border border-[#D5CFC5] bg-[#FFFFFF] p-6 sm:p-8 lg:sticky lg:top-24 lg:col-span-5"
                >
                  <div className="flex items-center justify-between gap-3 border-b border-[#D5CFC5] pb-4">
                    <span
                      className="text-[11px] tracking-[0.16em] text-[#4A6B65] uppercase"
                      style={MONO_FONT}
                    >
                      Perfil activo
                    </span>
                    <span
                      className="text-[12px] font-medium text-[#1E252B]"
                      style={MONO_FONT}
                    >
                      0{selectedPreferences.length} / 0{COMFORT_PREFERENCES.length}
                    </span>
                  </div>

                  {/* 6-segment flat sage meter */}
                  <div className="mt-4 grid grid-cols-6 gap-1.5" aria-hidden="true">
                    {COMFORT_PREFERENCES.map((pref, index) => {
                      const lit = index < selectedPreferences.length;
                      return (
                        <span
                          key={pref.id}
                          className={`h-[4px] transition-colors ${
                            lit ? 'bg-[#4A6B65]' : 'bg-[#EDEAE4]'
                          }`}
                        />
                      );
                    })}
                  </div>

                  <h3
                    className="mt-6 text-[30px] leading-[1.12] font-normal text-[#1E252B]"
                    style={SERIF_FONT}
                  >
                    Tu sala lista antes de llegar
                  </h3>

                  <p className="mt-3 text-[14px] leading-[1.65] text-[#61686D]">
                    Revisamos estos ajustes antes de recibirte para preparar luz, audio y pausas
                    desde el primer minuto.
                  </p>

                  <div className="mt-6 border-t border-[#D5CFC5] pt-4">
                    {selectedPreferences.length > 0 ? (
                      <ul className="divide-y divide-[#D5CFC5]">
                        <AnimatePresence initial={false}>
                          {selectedPreferences.map((pref) => (
                            <motion.li
                              key={pref.id}
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.2, ease: EASE_CALM }}
                              className="overflow-hidden"
                            >
                              <div className="flex items-center justify-between gap-3 py-2.5 text-[13.5px]">
                                <span className="flex min-w-0 items-center gap-2.5">
                                  <span
                                    className="inline-block h-1.5 w-1.5 shrink-0 bg-[#4A6B65]"
                                    aria-hidden="true"
                                  />
                                  <span className="truncate text-[#1E252B]">{pref.label}</span>
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleToggleComfort(pref.id)}
                                  aria-label={`Quitar ${pref.label}`}
                                  className="shrink-0 cursor-pointer p-1 text-[#61686D] transition-colors hover:text-[#1E252B]"
                                >
                                  <X className="h-3.5 w-3.5" strokeWidth={1.7} />
                                </button>
                              </div>
                            </motion.li>
                          ))}
                        </AnimatePresence>
                      </ul>
                    ) : (
                      <p className="py-3 text-[13.5px] leading-[1.65] text-[#61686D]">
                        Sin ajustes adicionales seleccionados. Te recibiremos con nuestro entorno
                        habitual: luz suave, silencio acústico y atención puntual.
                      </p>
                    )}
                  </div>

                  <div className="mt-5 border border-[#D5CFC5] bg-[#EDEAE4] p-4">
                    <p
                      className="text-[10.5px] tracking-[0.14em] text-[#61686D] uppercase"
                      style={MONO_FONT}
                    >
                      Especialidad vinculada
                    </p>
                    <p className="mt-1 text-[16px] font-medium text-[#1E252B]">
                      {activeSpecialty.name}
                    </p>
                    <p
                      className="mt-1 text-[11.5px] text-[#4A6B65]"
                      style={MONO_FONT}
                    >
                      {activeSpecialty.duration} · {activeSpecialty.sessionsLabel}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleJumpToSection('agenda')}
                    className="mt-6 flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 bg-[#1E252B] px-5 py-3 text-[13.5px] font-medium text-[#FFFFFF] transition-colors hover:bg-[#4A6B65]"
                  >
                    <span>Adjuntar a mi diagnóstico 3D</span>
                    <ArrowRight className="h-4 w-4" strokeWidth={1.6} />
                  </button>
                </aside>
              </div>
            </div>
          </section>

          {/* 5. EQUIPO ESPECIALISTA, SEDES & PREGUNTAS FRECUENTES */}
          <section
            id="equipo"
            className="scroll-mt-20 border-b border-[#D5CFC5] bg-[#FFFFFF] py-20 sm:py-24 lg:py-28"
          >
            <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
              <div className="grid grid-cols-1 items-end gap-6 lg:grid-cols-12">
                <div className="min-w-0 lg:col-span-7">
                  <p
                    className="text-[11px] tracking-[0.18em] text-[#4A6B65] uppercase"
                    style={MONO_FONT}
                  >
                    04 · Equipo, sedes y preguntas frecuentes
                  </p>
                  <h2
                    className="mt-3 text-[clamp(2.1rem,3.9vw,3.35rem)] leading-[1.08] font-normal tracking-[-0.015em] text-[#1E252B]"
                    style={SERIF_FONT}
                  >
                    Especialistas que explican con tiempo
                  </h2>
                </div>
                <p className="max-w-[44ch] text-[15px] leading-[1.68] text-[#61686D] lg:col-span-5 lg:justify-self-end">
                  Cada consulta se atiende en bloque privado para conversar tus opciones sin apuros
                  entre pacientes.
                </p>
              </div>

              {/* Specialist profiles */}
              <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {SPECIALISTS.map((doctor) => (
                  <article
                    key={doctor.name}
                    className="flex min-w-0 flex-col justify-between border border-[#D5CFC5] bg-[#FFFFFF] p-6"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3">
                        <span
                          className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#D5CFC5] bg-[#EDEAE4] text-[13px] tracking-[0.08em] text-[#4A6B65]"
                          style={MONO_FONT}
                          aria-hidden="true"
                        >
                          {doctor.initials}
                        </span>
                        <span
                          className="text-[10.5px] tracking-[0.1em] text-[#61686D] uppercase"
                          style={MONO_FONT}
                        >
                          {doctor.experience}
                        </span>
                      </div>

                      <h3
                        className="mt-6 text-[25px] leading-[1.15] font-normal text-[#1E252B]"
                        style={SERIF_FONT}
                      >
                        {doctor.name}
                      </h3>
                      <p className="mt-1.5 text-[13.5px] font-medium text-[#4A6B65]">
                        {doctor.role}
                      </p>
                      <p className="mt-3 text-[13.5px] leading-[1.6] text-[#61686D]">
                        {doctor.focus}
                      </p>
                    </div>

                    <p
                      className="mt-6 border-t border-[#D5CFC5] pt-3.5 text-[11px] tracking-[0.08em] text-[#61686D] uppercase"
                      style={MONO_FONT}
                    >
                      {doctor.sedes}
                    </p>
                  </article>
                ))}
              </div>

              {/* 2 Sedes detail strip */}
              <div className="mt-14 grid grid-cols-1 border-y border-[#D5CFC5] md:grid-cols-2 md:divide-x md:divide-[#D5CFC5]">
                {CLINICS.map((item, idx) => (
                  <div
                    key={item.id}
                    className={`flex min-w-0 flex-col justify-between py-8 ${
                      idx === 0 ? 'md:pr-10' : 'border-t border-[#D5CFC5] md:border-t-0 md:pl-10'
                    }`}
                  >
                    <div>
                      <p
                        className="flex items-center gap-2 text-[11px] tracking-[0.16em] text-[#4A6B65] uppercase"
                        style={MONO_FONT}
                      >
                        <MapPin className="h-3.5 w-3.5 shrink-0" strokeWidth={1.6} />
                        <span>
                          Sede 0{idx + 1} · {item.code}
                        </span>
                      </p>
                      <h3
                        className="mt-2.5 text-[28px] leading-[1.12] font-normal text-[#1E252B]"
                        style={SERIF_FONT}
                      >
                        {item.id} — {item.shortZone}
                      </h3>
                      <p className="mt-2 text-[14.5px] text-[#1E252B]">{item.zone}</p>
                      <div className="mt-4 space-y-1 text-[12.5px] text-[#61686D]" style={MONO_FONT}>
                        <p>{item.hoursWeek}</p>
                        <p>{item.hoursSat}</p>
                      </div>
                      <p className="mt-4 text-[14px] leading-[1.6] text-[#61686D]">
                        {item.note} {item.parking}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleSelectClinicAndBook(item.id)}
                      className="mt-6 inline-flex w-fit cursor-pointer items-center gap-2 text-[13.5px] font-medium text-[#1E252B] underline decoration-[#D5CFC5] underline-offset-8 transition-colors hover:text-[#4A6B65] hover:decoration-[#4A6B65]"
                    >
                      <span>Agendar en {item.id}</span>
                      <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.6} />
                    </button>
                  </div>
                ))}
              </div>

              {/* FAQ Accordion */}
              <div className="mt-16 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
                <div className="min-w-0 lg:col-span-4">
                  <p
                    className="text-[11px] tracking-[0.18em] text-[#4A6B65] uppercase"
                    style={MONO_FONT}
                  >
                    Preguntas frecuentes
                  </p>
                  <h3
                    className="mt-3 text-[32px] leading-[1.12] font-normal text-[#1E252B]"
                    style={SERIF_FONT}
                  >
                    Antes de tu primera visita
                  </h3>
                  <p className="mt-3 text-[14.5px] leading-[1.65] text-[#61686D]">
                    Información clara sobre seguros y reembolsos, tiempos del escaneo, horarios por
                    sede y estacionamiento cercano.
                  </p>
                </div>

                <div className="min-w-0 border-t border-[#D5CFC5] lg:col-span-8">
                  {FAQ_ITEMS.map((faq) => {
                    const isOpen = openFaqId === faq.id;
                    return (
                      <div key={faq.id} className="border-b border-[#D5CFC5]">
                        <button
                          type="button"
                          onClick={() => setOpenFaqId(isOpen ? '' : faq.id)}
                          aria-expanded={isOpen}
                          aria-controls={`faq-panel-${faq.id}`}
                          className="flex w-full cursor-pointer items-center justify-between gap-6 py-5 text-left focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#4A6B65]"
                        >
                          <span className="text-[16px] font-medium leading-snug text-[#1E252B]">
                            {faq.question}
                          </span>
                          <span className="shrink-0 text-[#4A6B65]" aria-hidden="true">
                            {isOpen ? (
                              <Minus className="h-4 w-4" strokeWidth={1.6} />
                            ) : (
                              <Plus className="h-4 w-4" strokeWidth={1.6} />
                            )}
                          </span>
                        </button>

                        <AnimatePresence initial={false}>
                          {isOpen && (
                            <motion.div
                              id={`faq-panel-${faq.id}`}
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.22, ease: EASE_CALM }}
                              className="overflow-hidden"
                            >
                              <p className="max-w-[66ch] pb-6 text-[14.5px] leading-[1.7] text-[#61686D]">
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
          </section>

          {/* 6. AGENDA DE DIAGNÓSTICO 3D */}
          <section
            id="agenda"
            className="scroll-mt-20 bg-[#EDEAE4] py-20 sm:py-24 lg:py-28"
          >
            <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
              <div className="max-w-2xl">
                <p
                  className="text-[11px] tracking-[0.18em] text-[#4A6B65] uppercase"
                  style={MONO_FONT}
                >
                  05 · Agenda de diagnóstico 3D
                </p>
                <h2
                  className="mt-3 text-[clamp(2.1rem,3.9vw,3.35rem)] leading-[1.08] font-normal tracking-[-0.015em] text-[#1E252B]"
                  style={SERIF_FONT}
                >
                  Reserva tu escaneo y plan digital
                </h2>
                <p className="mt-4 text-[15px] leading-[1.7] text-[#61686D]">
                  Incluye escucha de tus objetivos, captura óptica 3D y una hoja de ruta escrita
                  para evaluar con tranquilidad desde casa.
                </p>
              </div>

              <div className="mt-12 grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
                {/* Left summary card */}
                <aside
                  aria-label="Resumen del paciente"
                  className="min-w-0 border border-[#D5CFC5] bg-[#FFFFFF] p-6 sm:p-8 lg:col-span-5"
                >
                  <div className="flex items-center justify-between gap-2 border-b border-[#D5CFC5] pb-3.5">
                    <p
                      className="text-[11px] tracking-[0.16em] text-[#4A6B65] uppercase"
                      style={MONO_FONT}
                    >
                      Resumen de cita
                    </p>
                    <span
                      className="text-[11px] tracking-[0.12em] text-[#61686D] uppercase"
                      style={MONO_FONT}
                    >
                      {activeClinicInfo.code}
                    </span>
                  </div>

                  <dl className="mt-5 space-y-5">
                    <div className="border-b border-[#D5CFC5] pb-4">
                      <dt
                        className="text-[10.5px] tracking-[0.14em] text-[#61686D] uppercase"
                        style={MONO_FONT}
                      >
                        Sede seleccionada
                      </dt>
                      <dd
                        className="mt-1.5 text-[24px] leading-none font-normal text-[#1E252B]"
                        style={SERIF_FONT}
                      >
                        {activeClinicInfo.id}
                      </dd>
                      <p className="mt-2 text-[13.5px] text-[#61686D]">{activeClinicInfo.zone}</p>
                      <p
                        className="mt-1 text-[11.5px] text-[#61686D]"
                        style={MONO_FONT}
                      >
                        {activeClinicInfo.hoursWeek}
                      </p>
                    </div>

                    <div className="border-b border-[#D5CFC5] pb-4">
                      <dt
                        className="text-[10.5px] tracking-[0.14em] text-[#61686D] uppercase"
                        style={MONO_FONT}
                      >
                        Especialidad
                      </dt>
                      <dd
                        className="mt-1.5 text-[24px] leading-snug font-normal text-[#1E252B]"
                        style={SERIF_FONT}
                      >
                        {activeSpecialty.name}
                      </dd>
                      <p
                        className="mt-1 text-[11.5px] text-[#4A6B65]"
                        style={MONO_FONT}
                      >
                        {activeSpecialty.duration} · {activeSpecialty.sessionsLabel}
                      </p>
                    </div>

                    <div className="border-b border-[#D5CFC5] pb-4">
                      <dt
                        className="text-[10.5px] tracking-[0.14em] text-[#61686D] uppercase"
                        style={MONO_FONT}
                      >
                        Turno preferido
                      </dt>
                      <dd className="mt-1.5 flex flex-wrap items-baseline justify-between gap-2 text-[14.5px] text-[#1E252B]">
                        <span className="font-medium">{activeShiftOption.id}</span>
                        <span className="text-[12px] text-[#4A6B65]" style={MONO_FONT}>
                          {activeShiftOption.range}
                        </span>
                      </dd>
                    </div>

                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <dt
                          className="text-[10.5px] tracking-[0.14em] text-[#61686D] uppercase"
                          style={MONO_FONT}
                        >
                          Protocolo de confort
                        </dt>
                        <button
                          type="button"
                          onClick={() => handleJumpToSection('confort')}
                          className="cursor-pointer text-[12px] text-[#4A6B65] underline decoration-[#D5CFC5] underline-offset-4 transition-colors hover:decoration-[#4A6B65]"
                        >
                          Editar
                        </button>
                      </div>
                      <dd className="mt-3">
                        {selectedPreferences.length > 0 ? (
                          <div className="flex flex-wrap gap-2">
                            {selectedPreferences.map((pref) => (
                              <span
                                key={pref.id}
                                className="inline-flex items-center gap-1.5 border border-[#D5CFC5] bg-[#EDEAE4] px-2.5 py-1 text-[11.5px] text-[#1E252B]"
                              >
                                <span
                                  className="h-1.5 w-1.5 bg-[#4A6B65]"
                                  aria-hidden="true"
                                />
                                {pref.shortTag}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <p className="text-[13.5px] text-[#61686D]">
                            Ambiente estándar tranquilo (sin ajustes adicionales).
                          </p>
                        )}
                      </dd>
                    </div>
                  </dl>
                </aside>

                {/* Right booking form OR confirmation slip */}
                <div className="min-w-0 lg:col-span-7">
                  <AnimatePresence mode="wait">
                    {submission &&
                    submittedSpecialty &&
                    submittedClinicInfo &&
                    submittedShiftOption ? (
                      <motion.div
                        key="folio-confirmed"
                        role="status"
                        aria-live="polite"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.28, ease: EASE_CALM }}
                        className="border border-[#4A6B65] bg-[#FFFFFF] p-6 sm:p-10"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D5CFC5] pb-4">
                          <span
                            className="inline-flex items-center gap-2 text-[11px] tracking-[0.16em] text-[#4A6B65] uppercase"
                            style={MONO_FONT}
                          >
                            <Check className="h-4 w-4" strokeWidth={2} />
                            Solicitud registrada
                          </span>
                          <span
                            className="border border-[#D5CFC5] bg-[#EDEAE4] px-3 py-1 text-[12px] font-medium tracking-[0.1em] text-[#1E252B]"
                            style={MONO_FONT}
                          >
                            {submission.folio}
                          </span>
                        </div>

                        <h3
                          className="mt-7 text-[clamp(2rem,3.4vw,2.75rem)] leading-[1.1] font-normal text-[#1E252B]"
                          style={SERIF_FONT}
                        >
                          Te esperamos con calma,{' '}
                          <span className="text-[#4A6B65]">{submittedFirstName}</span>
                        </h3>

                        <p className="mt-4 max-w-[54ch] text-[15px] leading-[1.7] text-[#61686D]">
                          Guardamos tu solicitud de diagnóstico 3D para la sede de{' '}
                          <span className="font-medium text-[#1E252B]">
                            {submittedClinicInfo.id}
                          </span>
                          . En una clínica real, recepción te escribiría al{' '}
                          <span className="text-[#1E252B]" style={MONO_FONT}>
                            {submission.phone}
                          </span>{' '}
                          para confirmar la hora exacta.
                        </p>

                        <div className="mt-8 grid grid-cols-1 gap-x-8 gap-y-5 border-y border-[#D5CFC5] py-6 sm:grid-cols-2">
                          <div>
                            <p
                              className="text-[10.5px] tracking-[0.14em] text-[#61686D] uppercase"
                              style={MONO_FONT}
                            >
                              Paciente
                            </p>
                            <p className="mt-1 text-[15px] text-[#1E252B]">{submission.fullName}</p>
                          </div>
                          <div>
                            <p
                              className="text-[10.5px] tracking-[0.14em] text-[#61686D] uppercase"
                              style={MONO_FONT}
                            >
                              Sede y turno
                            </p>
                            <p className="mt-1 text-[15px] text-[#1E252B]">
                              {submittedClinicInfo.id} · {submittedShiftOption.id} (
                              {submittedShiftOption.range})
                            </p>
                          </div>
                          <div className="sm:col-span-2">
                            <p
                              className="text-[10.5px] tracking-[0.14em] text-[#61686D] uppercase"
                              style={MONO_FONT}
                            >
                              Especialidad seleccionada
                            </p>
                            <p
                              className="mt-1 text-[24px] font-normal text-[#1E252B]"
                              style={SERIF_FONT}
                            >
                              {submittedSpecialty.name}
                            </p>
                            <p
                              className="mt-1 text-[12px] text-[#4A6B65]"
                              style={MONO_FONT}
                            >
                              Duración orientativa: {submittedSpecialty.duration} ·{' '}
                              {submittedSpecialty.sessionsLabel}
                            </p>
                          </div>
                        </div>

                        <div className="mt-6">
                          <p
                            className="text-[10.5px] tracking-[0.14em] text-[#61686D] uppercase"
                            style={MONO_FONT}
                          >
                            Preferencias de confort adjuntas ({submittedPreferences.length})
                          </p>
                          {submittedPreferences.length > 0 ? (
                            <ul className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                              {submittedPreferences.map((pref) => (
                                <li
                                  key={pref.id}
                                  className="flex items-center gap-2.5 border border-[#D5CFC5] bg-[#EDEAE4] px-3.5 py-2.5 text-[13.5px] text-[#1E252B]"
                                >
                                  <Check
                                    className="h-3.5 w-3.5 shrink-0 text-[#4A6B65]"
                                    strokeWidth={2}
                                  />
                                  <span className="min-w-0">{pref.label}</span>
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <p className="mt-2 text-[14px] text-[#61686D]">
                              Ambiente estándar de Dentive: iluminación suave, silencio acústico y
                              atención puntual sin sala de espera concurrida.
                            </p>
                          )}
                        </div>

                        <div className="mt-8 flex flex-wrap items-center gap-5">
                          <button
                            type="button"
                            onClick={() => setSubmission(null)}
                            className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 border border-[#1E252B] bg-[#FFFFFF] px-5 py-2.5 text-[13.5px] font-medium text-[#1E252B] transition-colors hover:bg-[#EDEAE4]"
                          >
                            <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.6} />
                            <span>Modificar solicitud</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleJumpToSection('especialidades')}
                            className="cursor-pointer text-[13.5px] text-[#61686D] underline decoration-[#D5CFC5] underline-offset-4 transition-colors hover:text-[#1E252B] hover:decoration-[#1E252B]"
                          >
                            Ver otra especialidad
                          </button>
                        </div>
                      </motion.div>
                    ) : (
                      <motion.form
                        key="booking-form"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.24, ease: EASE_CALM }}
                        onSubmit={handleBookingSubmit}
                        noValidate
                        className="border border-[#D5CFC5] bg-[#FFFFFF] p-6 sm:p-8"
                      >
                        {/* 1. Clinic choice */}
                        <fieldset>
                          <legend
                            className="text-[11px] tracking-[0.16em] text-[#61686D] uppercase"
                            style={MONO_FONT}
                          >
                            01 · Elige tu sede en Lima
                          </legend>
                          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                            {CLINICS.map((item) => {
                              const isSelected = clinic === item.id;
                              return (
                                <button
                                  key={item.id}
                                  type="button"
                                  aria-pressed={isSelected}
                                  onClick={() => setClinic(item.id)}
                                  className={`flex min-w-0 cursor-pointer flex-col items-start border px-4 py-3.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#4A6B65] ${
                                    isSelected
                                      ? 'border-[#4A6B65] bg-[#EDEAE4] text-[#1E252B]'
                                      : 'border-[#D5CFC5] bg-[#FFFFFF] text-[#61686D] hover:border-[#61686D] hover:text-[#1E252B]'
                                  }`}
                                >
                                  <span
                                    className="text-[20px] leading-none font-normal text-[#1E252B]"
                                    style={SERIF_FONT}
                                  >
                                    {item.id}
                                  </span>
                                  <span
                                    className={`mt-1.5 text-[11px] ${
                                      isSelected ? 'text-[#4A6B65]' : 'text-[#61686D]'
                                    }`}
                                    style={MONO_FONT}
                                  >
                                    {item.shortZone} · {item.code}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </fieldset>

                        {/* 2. Specialty choice */}
                        <div className="mt-7">
                          <label
                            htmlFor="dentive-specialty"
                            className="block text-[11px] tracking-[0.16em] text-[#61686D] uppercase"
                            style={MONO_FONT}
                          >
                            02 · Especialidad de interés
                          </label>
                          <select
                            id="dentive-specialty"
                            value={activeSpecialtyId}
                            onChange={(e) => handleSelectSpecialty(e.target.value as SpecialtyId)}
                            style={{ colorScheme: 'light' }}
                            className="mt-2.5 min-h-[48px] w-full border border-[#D5CFC5] bg-[#FFFFFF] px-4 text-[14.5px] text-[#1E252B] transition-colors focus:border-[#4A6B65] focus:outline-none focus:ring-1 focus:ring-[#4A6B65]"
                          >
                            {SPECIALTIES.map((spec) => (
                              <option key={spec.id} value={spec.id}>
                                {spec.name} ({spec.duration})
                              </option>
                            ))}
                          </select>
                        </div>

                        {/* 3. Preferred shift */}
                        <fieldset className="mt-7">
                          <legend
                            className="text-[11px] tracking-[0.16em] text-[#61686D] uppercase"
                            style={MONO_FONT}
                          >
                            03 · Turno preferido
                          </legend>
                          <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                            {SHIFTS.map((option) => {
                              const isSelected = shift === option.id;
                              return (
                                <button
                                  key={option.id}
                                  type="button"
                                  aria-pressed={isSelected}
                                  onClick={() => setShift(option.id)}
                                  className={`cursor-pointer border px-3.5 py-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#4A6B65] ${
                                    isSelected
                                      ? 'border-[#4A6B65] bg-[#EDEAE4] text-[#1E252B]'
                                      : 'border-[#D5CFC5] bg-[#FFFFFF] text-[#61686D] hover:border-[#61686D] hover:text-[#1E252B]'
                                  }`}
                                >
                                  <p className="text-[14px] font-medium text-[#1E252B]">
                                    {option.id}
                                  </p>
                                  <p
                                    className={`mt-0.5 text-[11px] ${
                                      isSelected ? 'text-[#4A6B65]' : 'text-[#61686D]'
                                    }`}
                                    style={MONO_FONT}
                                  >
                                    {option.range}
                                  </p>
                                </button>
                              );
                            })}
                          </div>
                        </fieldset>

                        {/* 4. Contact inputs */}
                        <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2">
                          <div>
                            <label
                              htmlFor="dentive-fullname"
                              className="block text-[11px] tracking-[0.16em] text-[#61686D] uppercase"
                              style={MONO_FONT}
                            >
                              04 · Nombre completo
                            </label>
                            <input
                              id="dentive-fullname"
                              type="text"
                              autoComplete="name"
                              required
                              value={fullName}
                              onChange={(e) => {
                                setFullName(e.target.value);
                                if (formError) setFormError('');
                              }}
                              placeholder="Ej. Valeria Paredes"
                              className="mt-2.5 min-h-[48px] w-full border border-[#D5CFC5] bg-[#FFFFFF] px-4 text-[14.5px] text-[#1E252B] placeholder:text-[#61686D] transition-colors focus:border-[#4A6B65] focus:outline-none focus:ring-1 focus:ring-[#4A6B65]"
                            />
                          </div>

                          <div>
                            <label
                              htmlFor="dentive-phone"
                              className="block text-[11px] tracking-[0.16em] text-[#61686D] uppercase"
                              style={MONO_FONT}
                            >
                              05 · WhatsApp o teléfono
                            </label>
                            <input
                              id="dentive-phone"
                              type="tel"
                              autoComplete="tel"
                              required
                              value={phone}
                              onChange={(e) => {
                                setPhone(e.target.value);
                                if (formError) setFormError('');
                              }}
                              placeholder="Ej. 999 000 000"
                              className="mt-2.5 min-h-[48px] w-full border border-[#D5CFC5] bg-[#FFFFFF] px-4 text-[14.5px] text-[#1E252B] placeholder:text-[#61686D] transition-colors focus:border-[#4A6B65] focus:outline-none focus:ring-1 focus:ring-[#4A6B65]"
                            />
                          </div>
                        </div>

                        {formError && (
                          <p
                            role="alert"
                            className="mt-5 flex items-center gap-2.5 border-l-2 border-[#1E252B] bg-[#EDEAE4] px-4 py-3 text-[13.5px] text-[#1E252B]"
                          >
                            <AlertCircle className="h-4 w-4 shrink-0 text-[#4A6B65]" strokeWidth={1.8} />
                            <span>{formError}</span>
                          </p>
                        )}

                        <div className="mt-7 border-t border-[#D5CFC5] pt-5">
                          <p className="text-[13px] text-[#61686D]">
                            {selectedPreferences.length > 0
                              ? `Se adjuntará${selectedPreferences.length === 1 ? '' : 'n'} automáticamente ${selectedPreferences.length} preferencia${selectedPreferences.length === 1 ? '' : 's'} de confort a tu solicitud.`
                              : 'Puedes añadir preferencias de confort arriba antes o después de revisar tu solicitud.'}
                          </p>

                          <button
                            type="submit"
                            className="mt-5 flex min-h-[50px] w-full cursor-pointer items-center justify-center gap-2.5 bg-[#1E252B] px-6 py-3.5 text-[14px] font-medium text-[#FFFFFF] transition-colors hover:bg-[#4A6B65] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A6B65] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFFFFF]"
                          >
                            <span>Confirmar solicitud de diagnóstico 3D</span>
                            <ArrowRight className="h-4 w-4" strokeWidth={1.6} />
                          </button>

                          <p
                            className="mt-3 text-center text-[10.5px] tracking-[0.06em] text-[#61686D]"
                            style={MONO_FONT}
                          >
                            Demostración interactiva · Ningún dato se envía fuera de esta página
                          </p>
                        </div>
                      </motion.form>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </section>
        </main>

        {/* FLAT SLATE CHARCOAL FOOTER (pb-24 clearance for ShowcaseFloatingBar) */}
        <footer
          id="sedes"
          className="scroll-mt-20 bg-[#1E252B] pb-24 pt-16 text-[#FFFFFF] sm:pt-20"
        >
          <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
            <div className="grid grid-cols-1 gap-8 pb-12 lg:grid-cols-12 lg:items-end">
              <div className="min-w-0 lg:col-span-6">
                <p
                  className="text-[36px] leading-none font-normal text-[#FFFFFF] sm:text-[42px]"
                  style={SERIF_FONT}
                >
                  Dentive
                </p>
                <p className="mt-3 max-w-[44ch] text-[14.5px] leading-[1.7] text-[#D5CFC5]">
                  Odontología digital, alineadores y diagnóstico tridimensional en espacios
                  serenos con luz natural en Miraflores y San Isidro.
                </p>
              </div>
              <div className="lg:col-span-6 lg:justify-self-end">
                <button
                  type="button"
                  onClick={() => handleJumpToSection('agenda')}
                  className="inline-flex min-h-[46px] cursor-pointer items-center gap-2 bg-[#FFFFFF] px-6 py-3 text-[13.5px] font-medium text-[#1E252B] transition-colors hover:bg-[#EDEAE4]"
                >
                  <span>Solicitar diagnóstico 3D</span>
                  <ArrowUpRight className="h-4 w-4" strokeWidth={1.6} />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-10 border-t border-[#61686D] pt-10 sm:grid-cols-3">
              {CLINICS.map((item) => (
                <div key={item.id} className="min-w-0">
                  <p
                    className="flex items-center gap-2 text-[10.5px] tracking-[0.16em] text-[#EDEAE4] uppercase"
                    style={MONO_FONT}
                  >
                    <MapPin className="h-3.5 w-3.5 shrink-0" strokeWidth={1.6} />
                    <span>
                      Sede {item.id} · {item.code}
                    </span>
                  </p>
                  <p className="mt-3 text-[14.5px] text-[#FFFFFF]">{item.zone}</p>
                  <p className="mt-1.5 text-[12px] text-[#D5CFC5]" style={MONO_FONT}>
                    {item.hoursWeek}
                  </p>
                  <p className="text-[12px] text-[#D5CFC5]" style={MONO_FONT}>
                    {item.hoursSat}
                  </p>
                  <p className="mt-2.5 text-[13px] text-[#D5CFC5]">{item.note}</p>
                </div>
              ))}

              <div className="min-w-0">
                <p
                  className="text-[10.5px] tracking-[0.16em] text-[#EDEAE4] uppercase"
                  style={MONO_FONT}
                >
                  Navegación
                </p>
                <ul className="mt-3 space-y-2.5 text-[14px] text-[#D5CFC5]">
                  {navLinks.map((link) => (
                    <li key={link.id}>
                      <a
                        href={`#${link.id}`}
                        onClick={(e) => {
                          e.preventDefault();
                          handleJumpToSection(link.id);
                        }}
                        className="transition-colors hover:text-[#FFFFFF]"
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-14 flex flex-col gap-3 border-t border-[#61686D] pt-6 text-[12px] text-[#D5CFC5] sm:flex-row sm:items-center sm:justify-between">
              <span>Dentive · Miraflores &amp; San Isidro, Lima</span>
              <span className="text-[11px] tracking-[0.06em]" style={MONO_FONT}>
                Concepto de rediseño funcional — Caso de estudio de portafolio
              </span>
            </div>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}

export default DentiveDentalSite;
