'use client';

import React, { useMemo, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import {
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
  RotateCcw,
  ScanLine,
  Sun,
  X,
} from 'lucide-react';

type TreatmentId =
  | 'diseno-sonrisa'
  | 'ortodoncia-invisible'
  | 'carillas-porcelana'
  | 'rehabilitacion-integral';

type ClinicId = 'Miraflores' | 'San Isidro';

type ShiftId = 'Mañana' | 'Mediodía' | 'Tarde';

type ComfortId =
  | 'musica'
  | 'explicacion'
  | 'senal-pausa'
  | 'sesion-60'
  | 'iluminacion'
  | 'sedacion';

interface TimelineStep {
  code: string;
  duration: string;
  title: string;
  experience: string;
  sensation: string;
  preparation: string;
}

interface Treatment {
  id: TreatmentId;
  code: string;
  name: string;
  shortName: string;
  duration: string;
  sessionsLabel: string;
  comfortScore: string;
  comfortPercent: number;
  comfortSummary: string;
  lead: string;
  steps: TimelineStep[];
}

interface ComfortPreference {
  id: ComfortId;
  label: string;
  description: string;
  shortTag: string;
  channel: string;
  icon: 'headphones' | 'message' | 'hand' | 'clock' | 'sun' | 'feather';
}

interface ClinicInfo {
  id: ClinicId;
  code: string;
  shortZone: string;
  zone: string;
  hoursWeek: string;
  hoursSat: string;
  note: string;
}

interface ShiftOption {
  id: ShiftId;
  range: string;
  note: string;
}

interface BookingSubmission {
  folio: string;
  clinic: ClinicId;
  treatmentId: TreatmentId;
  shift: ShiftId;
  fullName: string;
  phone: string;
  comfortIds: ComfortId[];
}

const HERO_IMAGE_PATH = '/images/projects/dentive-dental-boutique.webp';

const HEADING_FONT: React.CSSProperties = {
  fontFamily: 'var(--font-space), sans-serif',
};

const BODY_FONT: React.CSSProperties = {
  fontFamily: 'var(--font-dm-sans), sans-serif',
};

const EASE_PRECISION: [number, number, number, number] = [0.22, 1, 0.36, 1];

const TREATMENTS: Treatment[] = [
  {
    id: 'diseno-sonrisa',
    code: 'DS',
    name: 'Diseño de Sonrisa Digital',
    shortName: 'Diseño Digital',
    duration: '2 – 3 semanas',
    sessionsLabel: '4 sesiones',
    comfortScore: '9.6 / 10',
    comfortPercent: 96,
    comfortSummary: 'Muy suave · sin molestias',
    lead: 'Planificamos tu sonrisa con precisión sobre tu propia fotografía y un escaneo tridimensional antes de realizar cualquier cambio definitivo.',
    steps: [
      {
        code: 'Sesión 01',
        duration: '45 min',
        title: 'Conversación y escaneo 3D',
        experience:
          'Nos cuentas qué te gusta de tu sonrisa y qué te gustaría suavizar. Tomamos fotografías calibradas y un escaneo rápido con cámara óptica ligera, sin pastas incómodas.',
        sensation: 'Sin anestesia · Totalmente digital',
        preparation: 'Acude siguiendo tu rutina habitual; no requieres preparación previa.',
      },
      {
        code: 'Sesión 02',
        duration: '50 min',
        title: 'Propuesta visual en pantalla',
        experience:
          'Revisamos juntos una vista tridimensional adaptada a las proporciones de tu rostro y tu expresión al reír. Ajustamos cada milímetro contigo hasta que se vea natural.',
        sensation: 'Revisión pausada y colaborativa',
        preparation: 'Si tienes fotos donde te sientes cómodo sonriendo, puedes traerlas.',
      },
      {
        code: 'Sesión 03',
        duration: '60 min',
        title: 'Prueba temporal en boca',
        experience:
          'Colocamos una maqueta delicada y removible para que te veas frente al espejo con luz real y converses con tranquilidad. Así decides con certeza antes de avanzar.',
        sensation: 'Reversible · Sin desgaste dental',
        preparation: 'Dispón de una hora tranquila para mirarte y evaluar con calma.',
      },
      {
        code: 'Sesión 04',
        duration: '60 min',
        title: 'Acabado y guía de cuidado',
        experience:
          'Completamos los retoques definidos con manos cuidadosas y pausas libres cuando las necesites. Recibes una pauta clara y simple para mantener tu sonrisa en casa.',
        sensation: 'Ritmo sereno · Pausas ilimitadas',
        preparation: 'Coordinamos una revisión breve de cortesía según tu comodidad.',
      },
    ],
  },
  {
    id: 'ortodoncia-invisible',
    code: 'OI',
    name: 'Ortodoncia Invisible',
    shortName: 'Ortodoncia Invisible',
    duration: '8 – 14 meses',
    sessionsLabel: '4 etapas',
    comfortScore: '9.3 / 10',
    comfortPercent: 93,
    comfortSummary: 'Ligera · presión suave inicial',
    lead: 'Alineamos tus dientes con férulas transparentes hechas a medida que se integran a tu vida diaria sin alambres ni visitas de urgencia.',
    steps: [
      {
        code: 'Sesión 01',
        duration: '45 min',
        title: 'Escaneo y simulación de avance',
        experience:
          'Registramos tu mordida con un escáner digital silencioso y limpio. Al terminar observas una secuencia clara de cómo se moverán tus dientes etapa por etapa.',
        sensation: 'Sin moldes de yeso · Cómoda',
        preparation: 'Acude después de tu cepillado normal.',
      },
      {
        code: 'Sesión 02',
        duration: '40 min',
        title: 'Entrega de primeros alineadores',
        experience:
          'Probamos tu primer juego para asegurar un borde suave y natural junto a las encías. Practicamos contigo cómo retirarlos al comer y cómo limpiarlos sin esfuerzo.',
        sensation: 'Sensación de ajuste leve por 48 horas',
        preparation: 'Te entregamos un estuche discreto para llevarlos siempre protegidos.',
      },
      {
        code: 'Sesión 03',
        duration: '30 min',
        title: 'Seguimiento breve y tranquilo',
        experience:
          'Cada pocas semanas verificamos el avance en citas puntuales, sin ajustes bruscos ni dolor. Si viajas o tienes un evento, adaptamos la entrega de tus férulas.',
        sensation: 'Controles cortos y predecibles',
        preparation: 'Trae tu último par de alineadores y coméntanos cómo te has sentido.',
      },
      {
        code: 'Sesión 04',
        duration: '40 min',
        title: 'Retención y sonrisa estable',
        experience:
          'Al completar la alineación acordada, preparamos contenciones transparentes para descansar por la noche y conservar tu nueva armonía con una rutina mínima.',
        sensation: 'Descanso nocturno ligero y estable',
        preparation: 'Agendamos controles semestrales opcionales de acompañamiento.',
      },
    ],
  },
  {
    id: 'carillas-porcelana',
    code: 'CP',
    name: 'Carillas de Porcelana',
    shortName: 'Carillas',
    duration: '3 – 4 semanas',
    sessionsLabel: '4 sesiones',
    comfortScore: '9.0 / 10',
    comfortPercent: 90,
    comfortSummary: 'Suave · anestesia focal cuidadosa',
    lead: 'Láminas ultrafinas de cerámica trabajadas con textura auténtica para armonizar tono, contorno y luz sin apariencia artificial.',
    steps: [
      {
        code: 'Sesión 01',
        duration: '50 min',
        title: 'Escucha, tono y escaneo 3D',
        experience:
          'Elegimos juntos un matiz natural bajo luz calibrada, respetando tus rasgos y edad. Registramos la forma de tus dientes de manera completamente digital.',
        sensation: 'Sin molestias · Conversación abierta',
        preparation: 'Ninguna preparación especial; solo tus dudas y expectativas.',
      },
      {
        code: 'Sesión 02',
        duration: '60 min',
        title: 'Prueba estética antes de crear',
        experience:
          'Probamos una versión provisional sobre tus dientes para que sientas el largo, el habla y la expresión en el espejo antes de pedir tus láminas definitivas.',
        sensation: 'Ves el cambio antes de confirmar',
        preparation: 'Puedes tomar fotografías para revisarlo con calma en casa.',
      },
      {
        code: 'Sesión 03',
        duration: '75 min',
        title: 'Preparación mínima y resguardo',
        experience:
          'Conservando al máximo tu esmalte natural, realizamos un ajuste sumamente fino con anestesia suave, silencio y pausas cada vez que levantes la mano.',
        sensation: 'Ritmo lento · Señal manual de pausa',
        preparation: 'Sales siempre con protección estética temporal cómoda.',
      },
      {
        code: 'Sesión 04',
        duration: '90 min',
        title: 'Colocación y pulido natural',
        experience:
          'Unimos cada pieza con cuidado bajo iluminación regulada y revisamos tu mordida con precisión digital para que al hablar y comer todo se sienta propio.',
        sensation: 'Integración suave y translúcida',
        preparation: 'Recomendamos evitar bebidas muy oscuras las primeras 24 horas.',
      },
    ],
  },
  {
    id: 'rehabilitacion-integral',
    code: 'RI',
    name: 'Rehabilitación Integral',
    shortName: 'Rehabilitación',
    duration: '6 – 12 semanas',
    sessionsLabel: '4 fases',
    comfortScore: '9.1 / 10',
    comfortPercent: 91,
    comfortSummary: 'Acompañada · plan por etapas',
    lead: 'Devolvemos comodidad al masticar, descanso mandibular y estética equilibrada avanzando por etapas claras y sin apuros.',
    steps: [
      {
        code: 'Sesión 01',
        duration: '60 min',
        title: 'Diagnóstico integral sin apuros',
        experience:
          'Escuchamos tu historia dental y cualquier molestia actual en un ambiente libre de juicios. Realizamos un estudio digital 3D completo y silencioso.',
        sensation: 'Escucha empática · Sin prisas',
        preparation: 'Si cuentas con estudios previos recientes, puedes traerlos o enviarlos luego.',
      },
      {
        code: 'Sesión 02',
        duration: '45 min',
        title: 'Plan comprensible por fases',
        experience:
          'Te entregamos una hoja de ruta ordenada por prioridad, con tiempos honestos y explicaciones sencillas para que decidas cómo y cuándo avanzar.',
        sensation: 'Claridad total · Sin tecnicismos',
        preparation: 'Puedes revisar la propuesta con tiempo antes de agendar cada fase.',
      },
      {
        code: 'Sesión 03',
        duration: '75 min',
        title: 'Restauración gradual por zonas',
        experience:
          'Trabajamos en bloques cómodos para evitar citas largas o agotadoras. Cada visita incluye tus preferencias de confort y descansos programados.',
        sensation: 'Sesiones dosificadas a tu ritmo',
        preparation: 'Te indicaremos con antelación si conviene acudir acompañado.',
      },
      {
        code: 'Sesión 04',
        duration: '50 min',
        title: 'Equilibrio final y seguimiento',
        experience:
          'Confirmamos que tu mordida se sienta firme, pareja y descansada al cerrar la mandíbula. Programamos un seguimiento cercano para cuidar lo logrado.',
        sensation: 'Estabilidad y alivio cotidiano',
        preparation: 'Recibes una pauta personalizada de cuidado y visitas preventivas.',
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
    channel: 'CH-01 · AUDIO',
    icon: 'headphones',
  },
  {
    id: 'explicacion',
    label: 'Explicación paso a paso',
    description: 'Te contamos en lenguaje simple qué ocurrirá antes de iniciar cada paso.',
    shortTag: 'Paso a paso',
    channel: 'CH-02 · GUÍA',
    icon: 'message',
  },
  {
    id: 'senal-pausa',
    label: 'Señal manual de pausa',
    description: 'Al levantar tu mano nos detenemos de inmediato y te damos el tiempo necesario.',
    shortTag: 'Señal de pausa',
    channel: 'CH-03 · PAUSAS',
    icon: 'hand',
  },
  {
    id: 'sesion-60',
    label: 'Sesión sin apuros (60 min)',
    description: 'Reservamos un bloque extendido para conversar, descansar y avanzar sin prisa.',
    shortTag: 'Bloque de 60 min',
    channel: 'CH-04 · TIEMPO',
    icon: 'clock',
  },
  {
    id: 'iluminacion',
    label: 'Iluminación tenue regulada',
    description: 'Ajustamos la intensidad de las lámparas y ofrecemos lentes suaves para tus ojos.',
    shortTag: 'Luz regulada',
    channel: 'CH-05 · LUZ',
    icon: 'sun',
  },
  {
    id: 'sedacion',
    label: 'Evaluación de sedación consciente',
    description: 'Conversamos con calma sobre opciones supervisadas de relajación si sientes ansiedad.',
    shortTag: 'Sedación consciente',
    channel: 'CH-06 · CALMA',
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
    note: 'Recepción privada y estacionamiento cercano.',
  },
  {
    id: 'San Isidro',
    code: 'SI-02',
    shortZone: 'Camino Real',
    zone: 'Zona Av. Camino Real, San Isidro · Lima',
    hoursWeek: 'Lun – Vie · 09:00 a 19:30',
    hoursSat: 'Sáb · 09:00 a 14:00',
    note: 'Salas acústicas con luz natural hacia el parque.',
  },
];

const SHIFTS: ShiftOption[] = [
  { id: 'Mañana', range: '09:00 – 12:00', note: 'Luz clara y ritmo pausado' },
  { id: 'Mediodía', range: '12:00 – 15:00', note: 'Horario intermedio tranquilo' },
  { id: 'Tarde', range: '15:00 – 19:00', note: 'Ideal al terminar la jornada' },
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
  treatmentCode: string,
  shift: ShiftId,
  fullName: string,
  phone: string,
  comfortCount: number
): string {
  const clinicCode = clinic === 'Miraflores' ? 'MF' : 'SI';
  const shiftCode = shift === 'Mañana' ? 'AM' : shift === 'Mediodía' ? 'MD' : 'PM';
  const seed = `${clinic}-${treatmentCode}-${shift}-${fullName.trim().toLowerCase()}-${phone.replace(/\D/g, '')}-${comfortCount}`;
  let checksum = 217;
  for (let i = 0; i < seed.length; i += 1) {
    checksum = (checksum * 31 + seed.charCodeAt(i)) % 900;
  }
  const numeric = String(checksum + 100);
  return `DTV-${clinicCode}${treatmentCode}-${shiftCode}${numeric}`;
}

export function DentiveDentalSite() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [activeTreatmentId, setActiveTreatmentId] = useState<TreatmentId>('diseno-sonrisa');
  const [activeStepIndex, setActiveStepIndex] = useState<number>(0);
  const [selectedComfortIds, setSelectedComfortIds] = useState<ComfortId[]>([
    'explicacion',
    'senal-pausa',
  ]);
  const [clinic, setClinic] = useState<ClinicId>('Miraflores');
  const [shift, setShift] = useState<ShiftId>('Mañana');
  const [fullName, setFullName] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [formError, setFormError] = useState<string>('');
  const [submission, setSubmission] = useState<BookingSubmission | null>(null);

  const activeTreatment = useMemo<Treatment>(
    () => TREATMENTS.find((item) => item.id === activeTreatmentId) ?? TREATMENTS[0],
    [activeTreatmentId]
  );

  const activeStep = activeTreatment.steps[activeStepIndex] ?? activeTreatment.steps[0];

  const railProgressPercent =
    ((activeStepIndex + 0.5) / activeTreatment.steps.length) * 100;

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

  const submittedTreatment = useMemo<Treatment | null>(() => {
    if (!submission) return null;
    return TREATMENTS.find((item) => item.id === submission.treatmentId) ?? TREATMENTS[0];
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

  function handleSelectTreatment(id: TreatmentId) {
    setActiveTreatmentId(id);
    setActiveStepIndex(0);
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

  function handleSelectTreatmentAndBook() {
    setSubmission(null);
    handleJumpToSection('agenda');
  }

  function handleBookingSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedName = fullName.trim();
    const cleanDigits = phone.replace(/\D/g, '');

    if (trimmedName.length < 2) {
      setFormError('Por favor ingresa tu nombre para personalizar tu folio de bienvenida.');
      return;
    }
    if (cleanDigits.length < 7) {
      setFormError('Ingresa un número de WhatsApp o teléfono válido (mínimo 7 dígitos).');
      return;
    }

    setFormError('');
    const folio = buildDeterministicFolio(
      clinic,
      activeTreatment.code,
      shift,
      trimmedName,
      phone,
      selectedComfortIds.length
    );

    setSubmission({
      folio,
      clinic,
      treatmentId: activeTreatment.id,
      shift,
      fullName: trimmedName,
      phone: phone.trim(),
      comfortIds: [...selectedComfortIds],
    });
  }

  const submittedFirstName = submission ? submission.fullName.split(/\s+/)[0] : '';

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="min-h-screen w-full overflow-x-clip bg-[#090E14] text-[#E8F0F7] selection:bg-[#5CE1E6] selection:text-[#060A0E]"
        style={BODY_FONT}
      >
        {/* 1. TRANSLUCENT DARK CONSOLE NAVBAR */}
        <header className="sticky top-0 z-40 border-b border-white/10 bg-[#090E14]/85 backdrop-blur-xl">
          <div className="mx-auto flex h-[72px] max-w-[1280px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-12">
            <a
              href="#inicio"
              onClick={(e) => {
                e.preventDefault();
                handleJumpToSection('inicio');
              }}
              className="flex min-w-0 items-center gap-3 rounded-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#5CE1E6] focus-visible:ring-offset-4 focus-visible:ring-offset-[#090E14]"
              aria-label="Dentive 3D, ir al inicio"
            >
              <span
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[#5CE1E6]/40 bg-[#5CE1E6]/10 text-[#5CE1E6] shadow-[0_0_16px_rgba(92,225,230,0.18)]"
                aria-hidden="true"
              >
                <ScanLine className="h-3.5 w-3.5" strokeWidth={1.8} />
              </span>
              <span className="flex min-w-0 items-baseline gap-2.5">
                <span
                  className="whitespace-nowrap text-[17px] font-semibold tracking-[0.2em] text-[#E8F0F7] uppercase sm:text-[18px]"
                  style={HEADING_FONT}
                >
                  DENTIVE <span className="text-[#5CE1E6]">·</span> 3D
                </span>
                <span className="hidden whitespace-nowrap font-mono text-[10px] tracking-[0.16em] text-[#8FA3B5] uppercase sm:inline">
                  Lima Clinical Lab
                </span>
              </span>
            </a>

            <nav className="hidden items-center gap-8 md:flex" aria-label="Navegación principal">
              <a
                href="#recorrido"
                onClick={(e) => {
                  e.preventDefault();
                  handleJumpToSection('recorrido');
                }}
                className="whitespace-nowrap font-mono text-[11px] tracking-[0.16em] text-[#8FA3B5] uppercase transition-colors hover:text-[#E8F0F7] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#5CE1E6] focus-visible:ring-offset-4 focus-visible:ring-offset-[#090E14]"
              >
                Recorrido
              </a>
              <a
                href="#confort"
                onClick={(e) => {
                  e.preventDefault();
                  handleJumpToSection('confort');
                }}
                className="whitespace-nowrap font-mono text-[11px] tracking-[0.16em] text-[#8FA3B5] uppercase transition-colors hover:text-[#E8F0F7] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#5CE1E6] focus-visible:ring-offset-4 focus-visible:ring-offset-[#090E14]"
              >
                Confort
              </a>
              <a
                href="#agenda"
                onClick={(e) => {
                  e.preventDefault();
                  handleJumpToSection('agenda');
                }}
                className="whitespace-nowrap font-mono text-[11px] tracking-[0.16em] text-[#8FA3B5] uppercase transition-colors hover:text-[#E8F0F7] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#5CE1E6] focus-visible:ring-offset-4 focus-visible:ring-offset-[#090E14]"
              >
                Agenda
              </a>
            </nav>

            <div className="flex shrink-0 items-center gap-3">
              <button
                type="button"
                onClick={() => handleJumpToSection('agenda')}
                className="hidden cursor-pointer whitespace-nowrap rounded-lg border border-[#5CE1E6]/65 bg-[#5CE1E6]/10 px-4 py-2.5 font-mono text-[11px] font-medium tracking-[0.14em] text-[#E8F0F7] uppercase shadow-[0_0_20px_rgba(92,225,230,0.18)] transition-all hover:border-[#5CE1E6] hover:bg-[#5CE1E6]/20 hover:shadow-[0_0_28px_rgba(92,225,230,0.32)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#5CE1E6] focus-visible:ring-offset-2 focus-visible:ring-offset-[#090E14] md:inline-flex md:items-center md:gap-2"
              >
                <span>DIAGNÓSTICO 3D</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-[#5CE1E6]" strokeWidth={1.8} />
              </button>

              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-expanded={mobileMenuOpen}
                aria-controls="dentive-mobile-nav"
                aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-white/15 bg-[#111923] text-[#E8F0F7] transition-colors hover:border-[#5CE1E6]/50 hover:text-[#5CE1E6] md:hidden"
              >
                {mobileMenuOpen ? (
                  <X className="h-4 w-4" strokeWidth={1.8} />
                ) : (
                  <Menu className="h-4 w-4" strokeWidth={1.8} />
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
                transition={{ duration: 0.24, ease: EASE_PRECISION }}
                className="overflow-hidden border-t border-white/10 bg-[#0B121A]/95 backdrop-blur-xl md:hidden"
              >
                <div className="px-5 pb-6 pt-3">
                  <div className="flex flex-col divide-y divide-white/8">
                    <a
                      href="#recorrido"
                      onClick={(e) => {
                        e.preventDefault();
                        handleJumpToSection('recorrido');
                      }}
                      className="flex items-center justify-between py-3.5 font-mono text-[12px] tracking-[0.15em] text-[#E8F0F7] uppercase"
                    >
                      <span>01 · Recorrido</span>
                      <ArrowRight className="h-3.5 w-3.5 text-[#5CE1E6]" strokeWidth={1.6} />
                    </a>
                    <a
                      href="#confort"
                      onClick={(e) => {
                        e.preventDefault();
                        handleJumpToSection('confort');
                      }}
                      className="flex items-center justify-between py-3.5 font-mono text-[12px] tracking-[0.15em] text-[#E8F0F7] uppercase"
                    >
                      <span>02 · Confort</span>
                      <ArrowRight className="h-3.5 w-3.5 text-[#5CE1E6]" strokeWidth={1.6} />
                    </a>
                    <a
                      href="#agenda"
                      onClick={(e) => {
                        e.preventDefault();
                        handleJumpToSection('agenda');
                      }}
                      className="flex items-center justify-between py-3.5 font-mono text-[12px] tracking-[0.15em] text-[#E8F0F7] uppercase"
                    >
                      <span>03 · Agenda</span>
                      <ArrowRight className="h-3.5 w-3.5 text-[#5CE1E6]" strokeWidth={1.6} />
                    </a>
                    <a
                      href="#sedes"
                      onClick={(e) => {
                        e.preventDefault();
                        handleJumpToSection('sedes');
                      }}
                      className="flex items-center justify-between py-3.5 font-mono text-[12px] tracking-[0.15em] text-[#8FA3B5] uppercase"
                    >
                      <span>Sedes Lima</span>
                      <ArrowRight className="h-3.5 w-3.5 text-[#8FA3B5]" strokeWidth={1.6} />
                    </a>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleJumpToSection('agenda')}
                    className="mt-5 flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#5CE1E6]/70 bg-[#5CE1E6]/12 px-5 py-3.5 font-mono text-[11px] font-medium tracking-[0.15em] text-[#E8F0F7] uppercase shadow-[0_0_20px_rgba(92,225,230,0.18)]"
                  >
                    <span>DIAGNÓSTICO 3D</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#5CE1E6]" strokeWidth={1.8} />
                  </button>

                  <p className="mt-4 font-mono text-[10px] tracking-[0.14em] text-[#8FA3B5] uppercase">
                    Miraflores · San Isidro, Lima
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </header>

        <main>
          {/* 2. DARK 3D SCANNING TECH HERO */}
          <section
            id="inicio"
            className="relative scroll-mt-20 overflow-hidden border-b border-white/10 bg-[#090E14] pb-16 pt-10 sm:pb-24 sm:pt-14 lg:pb-28 lg:pt-16"
          >
            {/* Ambient dark optical lighting & masked precision coordinate grid */}
            <div
              className="pointer-events-none absolute inset-0"
              aria-hidden="true"
              style={{
                background:
                  'radial-gradient(ellipse 56% 52% at 74% 38%, rgba(92, 225, 230, 0.13), transparent 72%), radial-gradient(ellipse 40% 42% at 14% 72%, rgba(29, 41, 54, 0.55), transparent 70%)',
              }}
            />
            <div
              className="pointer-events-none absolute inset-0 opacity-45"
              aria-hidden="true"
              style={{
                backgroundImage:
                  'linear-gradient(to right, rgba(92, 225, 230, 0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(92, 225, 230, 0.045) 1px, transparent 1px)',
                backgroundSize: '64px 64px',
                maskImage: 'radial-gradient(ellipse 80% 72% at 62% 38%, black 20%, transparent 78%)',
                WebkitMaskImage:
                  'radial-gradient(ellipse 80% 72% at 62% 38%, black 20%, transparent 78%)',
              }}
            />

            <div className="relative mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
              {/* Top telemetry strip */}
              <div className="mb-8 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3.5 sm:mb-12">
                <p className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.18em] text-[#8FA3B5] uppercase sm:text-[11px]">
                  <motion.span
                    aria-hidden="true"
                    className="inline-block h-1.5 w-1.5 rounded-full bg-[#5CE1E6] shadow-[0_0_8px_#5CE1E6]"
                    animate={{ opacity: [1, 0.35, 1] }}
                    transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
                  />
                  <span>Miraflores · San Isidro, Lima</span>
                </p>
                <p className="font-mono text-[10px] tracking-[0.18em] text-[#5CE1E6] uppercase sm:text-[11px]">
                  PRECISIÓN DIGITAL · 0.02 MM
                </p>
              </div>

              <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
                {/* Left chrome editorial headline */}
                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, ease: EASE_PRECISION }}
                  className="min-w-0 lg:col-span-5"
                >
                  <div className="inline-flex items-center gap-2 rounded-full border border-[#5CE1E6]/25 bg-[#111923]/80 px-3.5 py-1.5 font-mono text-[10px] tracking-[0.16em] text-[#5CE1E6] uppercase backdrop-blur-md">
                    <span>SISTEMA DE ESCANEO ÓPTICO</span>
                  </div>

                  <h1
                    className="mt-6 text-[clamp(2.55rem,5vw,4.35rem)] leading-[1.03] font-medium tracking-[-0.03em] text-[#E8F0F7]"
                    style={HEADING_FONT}
                  >
                    Odontología digital diseñada en{' '}
                    <span className="bg-gradient-to-r from-[#E8F0F7] via-[#9EEEF2] to-[#5CE1E6] bg-clip-text text-transparent">
                      3D
                    </span>
                  </h1>

                  <p className="mt-6 max-w-[42ch] text-[15px] leading-[1.72] text-[#8FA3B5] sm:text-[16px]">
                    Planificación clínica visible antes de empezar, escaneo óptico sin moldes y
                    salas preparadas a tu ritmo para una visita precisa, silenciosa y sin apuros.
                  </p>

                  <div className="mt-8 flex flex-wrap items-center gap-4">
                    <button
                      type="button"
                      onClick={() => handleJumpToSection('agenda')}
                      className="inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-2.5 rounded-lg bg-[#5CE1E6] px-6 py-3 font-mono text-[11px] font-semibold tracking-[0.14em] text-[#060A0E] uppercase shadow-[0_0_28px_rgba(92,225,230,0.28)] transition-all hover:bg-[#82EBEF] hover:shadow-[0_0_36px_rgba(92,225,230,0.42)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5CE1E6] focus-visible:ring-offset-2 focus-visible:ring-offset-[#090E14]"
                    >
                      <span>Agendar diagnóstico 3D</span>
                      <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleJumpToSection('recorrido')}
                      className="inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-lg border border-white/15 bg-[#111923]/80 px-5 py-3 font-mono text-[11px] tracking-[0.14em] text-[#E8F0F7] uppercase transition-colors hover:border-[#5CE1E6]/45 hover:text-[#5CE1E6] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#5CE1E6]"
                    >
                      <span>Explorar recorrido</span>
                    </button>
                  </div>

                  {/* Clinic modules */}
                  <div className="mt-10 grid grid-cols-2 gap-4 border-t border-white/10 pt-5 sm:mt-12">
                    <div className="min-w-0">
                      <p className="font-mono text-[10px] tracking-[0.16em] text-[#5CE1E6] uppercase">
                        SEDE 01 · MF
                      </p>
                      <p className="mt-1 text-[13.5px] font-medium text-[#E8F0F7]">Miraflores</p>
                      <p className="text-[12px] text-[#8FA3B5]">Zona Dos de Mayo</p>
                    </div>
                    <div className="min-w-0 border-l border-white/10 pl-4">
                      <p className="font-mono text-[10px] tracking-[0.16em] text-[#5CE1E6] uppercase">
                        SEDE 02 · SI
                      </p>
                      <p className="mt-1 text-[13.5px] font-medium text-[#E8F0F7]">San Isidro</p>
                      <p className="text-[12px] text-[#8FA3B5]">Zona Camino Real</p>
                    </div>
                  </div>
                </motion.div>

                {/* Right Precision 3D Optical Scan Viewport */}
                <motion.figure
                  initial={{ opacity: 0, y: 22, scale: 0.985 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.65, delay: 0.08, ease: EASE_PRECISION }}
                  className="min-w-0 lg:col-span-7"
                >
                  <div className="rounded-2xl border border-[#5CE1E6]/22 bg-[#111923]/80 p-2.5 shadow-[0_32px_90px_rgba(0,0,0,0.68),0_0_60px_rgba(92,225,230,0.08)] backdrop-blur-xl sm:p-3.5">
                    {/* Console viewport header */}
                    <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 px-1">
                      <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.15em] text-[#8FA3B5] uppercase">
                        <span className="h-2 w-2 rounded-full bg-[#5CE1E6]/80" aria-hidden="true" />
                        <span>VIEWPORT // DTV-OPTICS-03</span>
                      </div>
                      <span className="font-mono text-[10px] tracking-[0.15em] text-[#5CE1E6] uppercase">
                        MALLA CALIBRADA
                      </span>
                    </div>

                    {/* Scan frame */}
                    <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-[#5CE1E6]/20 bg-[#090E14]">
                      <img
                        src={HERO_IMAGE_PATH}
                        alt="Sala clínica minimalista de Dentive 3D escaneada en perspectiva óptica"
                        className="h-full w-full object-cover object-center brightness-[0.82] contrast-[1.06] saturate-[0.72]"
                      />

                      {/* Subtle obsidian optical vignette */}
                      <div
                        className="pointer-events-none absolute inset-0"
                        aria-hidden="true"
                        style={{
                          background:
                            'linear-gradient(180deg, rgba(9,14,20,0.5) 0%, rgba(9,14,20,0.08) 38%, rgba(9,14,20,0.58) 100%)',
                        }}
                      />

                      {/* Fine cyan coordinate crosshair overlay */}
                      <div
                        className="pointer-events-none absolute inset-0 opacity-20"
                        aria-hidden="true"
                        style={{
                          backgroundImage:
                            'linear-gradient(to right, rgba(92,225,230,0.35) 1px, transparent 1px), linear-gradient(to bottom, rgba(92,225,230,0.35) 1px, transparent 1px)',
                          backgroundSize: '48px 48px',
                        }}
                      />

                      {/* Center micro-reticle */}
                      <div
                        className="pointer-events-none absolute left-1/2 top-1/2 hidden -translate-x-1/2 -translate-y-1/2 opacity-50 sm:block"
                        aria-hidden="true"
                      >
                        <div className="relative h-10 w-10">
                          <span className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-[#5CE1E6]/60" />
                          <span className="absolute left-0 top-1/2 h-px w-full -translate-y-1/2 bg-[#5CE1E6]/60" />
                          <span className="absolute left-1/2 top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#5CE1E6]" />
                        </div>
                      </div>

                      {/* Animated subtle horizontal laser scan line (GPU transform-only) */}
                      <motion.div
                        className="pointer-events-none absolute inset-0"
                        aria-hidden="true"
                        initial={{ y: '-96%' }}
                        animate={{ y: ['-96%', '-2%', '-96%'] }}
                        transition={{ duration: 7.5, repeat: Infinity, ease: 'easeInOut' }}
                      >
                        <div
                          className="absolute inset-x-0 bottom-0 h-10"
                          style={{
                            background:
                              'linear-gradient(180deg, rgba(92,225,230,0) 0%, rgba(92,225,230,0.18) 100%)',
                          }}
                        />
                        <div
                          className="absolute inset-x-0 -bottom-6 h-6"
                          style={{
                            background:
                              'linear-gradient(180deg, rgba(92,225,230,0.16) 0%, rgba(92,225,230,0) 100%)',
                          }}
                        />
                        <div className="absolute inset-x-0 bottom-0 h-[1.5px] bg-[#5CE1E6] shadow-[0_0_16px_rgba(92,225,230,0.95),0_0_32px_rgba(92,225,230,0.55)]" />
                      </motion.div>

                      {/* Four precision cyan corner reticles */}
                      <span
                        className="pointer-events-none absolute left-3 top-3 h-5 w-5 border-l-[1.5px] border-t-[1.5px] border-[#5CE1E6] sm:left-4 sm:top-4 sm:h-6 sm:w-6"
                        aria-hidden="true"
                      />
                      <span
                        className="pointer-events-none absolute right-3 top-3 h-5 w-5 border-r-[1.5px] border-t-[1.5px] border-[#5CE1E6] sm:right-4 sm:top-4 sm:h-6 sm:w-6"
                        aria-hidden="true"
                      />
                      <span
                        className="pointer-events-none absolute bottom-3 left-3 h-5 w-5 border-b-[1.5px] border-l-[1.5px] border-[#5CE1E6] sm:bottom-4 sm:left-4 sm:h-6 sm:w-6"
                        aria-hidden="true"
                      />
                      <span
                        className="pointer-events-none absolute bottom-3 right-3 h-5 w-5 border-b-[1.5px] border-r-[1.5px] border-[#5CE1E6] sm:bottom-4 sm:right-4 sm:h-6 sm:w-6"
                        aria-hidden="true"
                      />

                      {/* Telemetry HUD badge */}
                      <div className="absolute left-5 top-5 inline-flex items-center gap-2 rounded-md border border-[#5CE1E6]/40 bg-[#090E14]/82 px-2.5 py-1.5 backdrop-blur-md sm:left-6 sm:top-6 sm:px-3">
                        <motion.span
                          aria-hidden="true"
                          className="h-1.5 w-1.5 rounded-full bg-[#5CE1E6] shadow-[0_0_8px_#5CE1E6]"
                          animate={{ opacity: [1, 0.3, 1] }}
                          transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                        />
                        <span className="font-mono text-[10px] font-medium tracking-[0.14em] text-[#E8F0F7] uppercase sm:text-[10.5px]">
                          SCAN 3D · 0.02 MM
                        </span>
                      </div>

                      {/* Subtle bottom-right optical readout */}
                      <div className="absolute bottom-5 right-5 hidden items-center gap-3 rounded-md border border-white/15 bg-[#090E14]/78 px-3 py-1.5 font-mono text-[10px] tracking-[0.14em] text-[#8FA3B5] uppercase backdrop-blur-md sm:inline-flex sm:bottom-6 sm:right-6">
                        <span>SIN MOLDES</span>
                        <span className="text-[#5CE1E6]">·</span>
                        <span className="text-[#E8F0F7]">ESCALA 1:1</span>
                      </div>
                    </div>

                    <figcaption className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1 font-mono text-[10px] tracking-[0.14em] text-[#8FA3B5] uppercase">
                      <span>FIG. 01 — Sala clínica de luz calibrada</span>
                      <span className="text-[#5CE1E6]/90">Sin sala de espera</span>
                    </figcaption>
                  </div>
                </motion.figure>
              </div>

              {/* 3-column precision spec strip */}
              <div className="mt-12 grid grid-cols-1 gap-4 sm:mt-16 sm:grid-cols-3">
                <div className="min-w-0 rounded-xl border border-[#5CE1E6]/15 bg-[#111923]/65 p-5 backdrop-blur-md">
                  <p className="font-mono text-[10px] tracking-[0.18em] text-[#5CE1E6] uppercase">
                    01 / Escaneo óptico
                  </p>
                  <p className="mt-2.5 text-[14px] leading-[1.62] text-[#8FA3B5]">
                    Capturamos tu sonrisa con cámara ligera en pocos minutos, sin pastas ni moldes
                    incómodos.
                  </p>
                </div>
                <div className="min-w-0 rounded-xl border border-[#5CE1E6]/15 bg-[#111923]/65 p-5 backdrop-blur-md">
                  <p className="font-mono text-[10px] tracking-[0.18em] text-[#5CE1E6] uppercase">
                    02 / Vista previa 3D
                  </p>
                  <p className="mt-2.5 text-[14px] leading-[1.62] text-[#8FA3B5]">
                    Observas la simulación y pruebas una versión temporal antes de confirmar cada
                    paso clínico.
                  </p>
                </div>
                <div className="min-w-0 rounded-xl border border-[#5CE1E6]/15 bg-[#111923]/65 p-5 backdrop-blur-md">
                  <p className="font-mono text-[10px] tracking-[0.18em] text-[#5CE1E6] uppercase">
                    03 / Calma calibrada
                  </p>
                  <p className="mt-2.5 text-[14px] leading-[1.62] text-[#8FA3B5]">
                    Un paciente por bloque, iluminación regulable y parámetros de confort elegidos
                    por ti antes de llegar.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* 3. INTERACTIVE TREATMENT TIMELINE WITH ILLUMINATED CYAN PROGRESS RAIL */}
          <section
            id="recorrido"
            className="scroll-mt-20 border-b border-white/10 bg-[#0B121A] py-20 sm:py-24 lg:py-28"
          >
            <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
              <div className="grid grid-cols-1 items-end gap-6 lg:grid-cols-12">
                <div className="min-w-0 lg:col-span-7">
                  <p className="font-mono text-[10px] tracking-[0.2em] text-[#5CE1E6] uppercase sm:text-[11px]">
                    01 // Recorrido de tratamiento 3D
                  </p>
                  <h2
                    className="mt-3 text-[clamp(2rem,4vw,3.3rem)] leading-[1.06] font-medium tracking-[-0.025em] text-[#E8F0F7]"
                    style={HEADING_FONT}
                  >
                    Cada etapa trazada antes de sentarte
                  </h2>
                </div>
                <p className="max-w-[44ch] text-[14.5px] leading-[1.68] text-[#8FA3B5] lg:col-span-5 lg:justify-self-end">
                  Cambia de tratamiento para revisar fases exactas, número de sesiones, duración
                  estimada y qué sentirás en cada visita.
                </p>
              </div>

              {/* Treatment console tablist with glowing active indicator */}
              <div
                role="tablist"
                aria-label="Tratamientos dentales"
                className="mt-10 grid grid-cols-1 gap-2 rounded-2xl border border-[#5CE1E6]/15 bg-[#090E14]/90 p-2 sm:grid-cols-2 lg:grid-cols-4"
              >
                {TREATMENTS.map((treatment, index) => {
                  const isActive = treatment.id === activeTreatment.id;
                  return (
                    <button
                      key={treatment.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => handleSelectTreatment(treatment.id)}
                      className={`relative flex min-w-0 cursor-pointer flex-col items-start justify-between gap-2 rounded-xl px-4 py-3.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#5CE1E6] ${
                        isActive ? 'text-[#E8F0F7]' : 'text-[#8FA3B5] hover:text-[#E8F0F7]'
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="dentive-active-treatment"
                          transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                          className="absolute inset-0 rounded-xl border border-[#5CE1E6]/50 bg-[#1D2936]/90 shadow-[0_0_24px_rgba(92,225,230,0.14),inset_0_1px_0_rgba(92,225,230,0.3)]"
                          aria-hidden="true"
                        />
                      )}
                      <span
                        className={`relative z-10 flex w-full items-center justify-between gap-2 font-mono text-[10px] tracking-[0.16em] uppercase ${
                          isActive ? 'text-[#5CE1E6]' : 'text-[#8FA3B5]'
                        }`}
                      >
                        <span>
                          0{index + 1} · {treatment.code}
                        </span>
                        <span className="text-[10px] opacity-85">{treatment.sessionsLabel}</span>
                      </span>
                      <span
                        className="relative z-10 text-[16.5px] font-medium leading-snug"
                        style={HEADING_FONT}
                      >
                        {treatment.shortName}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Dynamic telemetry summary console */}
              <div className="mt-5 rounded-2xl border border-[#5CE1E6]/15 bg-[#111923] p-5 sm:p-7">
                <div className="grid grid-cols-1 gap-7 lg:grid-cols-12 lg:items-center">
                  <div className="min-w-0 lg:col-span-5">
                    <p className="font-mono text-[10px] tracking-[0.18em] text-[#5CE1E6] uppercase">
                      Protocolo // {activeTreatment.name}
                    </p>
                    <p className="mt-2.5 text-[14.5px] leading-[1.68] text-[#8FA3B5]">
                      {activeTreatment.lead}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-5 border-t border-white/10 pt-5 sm:grid-cols-3 sm:gap-6 lg:col-span-7 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
                    <div className="min-w-0">
                      <p className="font-mono text-[10px] tracking-[0.16em] text-[#8FA3B5] uppercase">
                        Duración total
                      </p>
                      <p
                        className="mt-1.5 font-mono text-[20px] font-medium tracking-[-0.02em] text-[#E8F0F7] sm:text-[22px]"
                      >
                        {activeTreatment.duration}
                      </p>
                    </div>

                    <div className="min-w-0">
                      <p className="font-mono text-[10px] tracking-[0.16em] text-[#8FA3B5] uppercase">
                        Sesiones
                      </p>
                      <p className="mt-1.5 font-mono text-[20px] font-medium tracking-[-0.02em] text-[#E8F0F7] sm:text-[22px]">
                        {activeTreatment.sessionsLabel}
                      </p>
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-baseline justify-between gap-2">
                        <p className="font-mono text-[10px] tracking-[0.16em] text-[#8FA3B5] uppercase">
                          Confort
                        </p>
                        <span className="font-mono text-[11px] font-medium text-[#5CE1E6]">
                          {activeTreatment.comfortScore}
                        </span>
                      </div>
                      <div className="mt-2.5 h-[4px] w-full overflow-hidden rounded-full bg-[#1D2936]">
                        <motion.div
                          className="h-full origin-left rounded-full bg-[#5CE1E6] shadow-[0_0_12px_rgba(92,225,230,0.8)]"
                          initial={false}
                          animate={{ scaleX: activeTreatment.comfortPercent / 100 }}
                          transition={{ duration: 0.45, ease: EASE_PRECISION }}
                        />
                      </div>
                      <p className="mt-2 text-[12px] text-[#8FA3B5]">
                        {activeTreatment.comfortSummary}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Illuminated Cyan Progress Rail (Desktop Horizontal Control Track) */}
              <div className="mt-10 hidden lg:block">
                <div className="relative flex h-6 items-center">
                  <div className="relative h-[2px] w-full rounded-full bg-[#1D2936]">
                    <motion.div
                      className="absolute inset-y-0 left-0 rounded-full bg-[#5CE1E6] shadow-[0_0_14px_rgba(92,225,230,0.85)]"
                      initial={false}
                      animate={{ width: `${railProgressPercent}%` }}
                      transition={{ duration: 0.4, ease: EASE_PRECISION }}
                    />
                  </div>
                  <div className="absolute inset-0 grid grid-cols-4 items-center">
                    {activeTreatment.steps.map((step, index) => {
                      const isReached = index <= activeStepIndex;
                      const isCurrent = index === activeStepIndex;
                      return (
                        <div key={step.code} className="flex items-center justify-center">
                          <button
                            type="button"
                            onClick={() => setActiveStepIndex(index)}
                            aria-label={`Ver ${step.code}: ${step.title}`}
                            aria-pressed={isCurrent}
                            className={`h-4 w-4 cursor-pointer rounded-full border-2 transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5CE1E6] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B121A] ${
                              isCurrent
                                ? 'scale-110 border-[#5CE1E6] bg-[#5CE1E6] shadow-[0_0_18px_rgba(92,225,230,0.95)]'
                                : isReached
                                  ? 'border-[#5CE1E6] bg-[#090E14] shadow-[0_0_10px_rgba(92,225,230,0.5)] hover:bg-[#5CE1E6]/25'
                                  : 'border-[#334659] bg-[#090E14] hover:border-[#5CE1E6]/60'
                            }`}
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Mobile / Tablet compact illuminated rail bar */}
              <div className="mt-7 lg:hidden">
                <div className="mb-2 flex items-center justify-between font-mono text-[10px] tracking-[0.16em] text-[#8FA3B5] uppercase">
                  <span>Progreso de fase</span>
                  <span className="text-[#5CE1E6]">
                    0{activeStepIndex + 1} / 0{activeTreatment.steps.length}
                  </span>
                </div>
                <div className="h-[3px] w-full overflow-hidden rounded-full bg-[#1D2936]">
                  <motion.div
                    className="h-full origin-left rounded-full bg-[#5CE1E6] shadow-[0_0_12px_rgba(92,225,230,0.85)]"
                    initial={false}
                    animate={{ scaleX: (activeStepIndex + 1) / activeTreatment.steps.length }}
                    transition={{ duration: 0.35, ease: EASE_PRECISION }}
                  />
                </div>
              </div>

              {/* Phase cards */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTreatment.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.28, ease: EASE_PRECISION }}
                  className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:mt-8 lg:grid-cols-4"
                >
                  {activeTreatment.steps.map((step, index) => {
                    const isSelected = index === activeStepIndex;
                    const isCompleted = index < activeStepIndex;
                    return (
                      <button
                        key={step.code}
                        type="button"
                        onClick={() => setActiveStepIndex(index)}
                        aria-pressed={isSelected}
                        className={`flex h-full min-w-0 cursor-pointer flex-col justify-between rounded-2xl border p-5 text-left transition-all focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#5CE1E6] sm:p-6 ${
                          isSelected
                            ? 'border-[#5CE1E6]/55 bg-[#111923] shadow-[0_0_28px_rgba(92,225,230,0.12),inset_0_1px_0_rgba(92,225,230,0.28)]'
                            : isCompleted
                              ? 'border-[#5CE1E6]/25 bg-[#111923]/80 hover:border-[#5CE1E6]/45'
                              : 'border-white/10 bg-[#111923]/55 hover:border-[#5CE1E6]/30 hover:bg-[#111923]/85'
                        }`}
                      >
                        <div>
                          <div className="flex items-center gap-3">
                            <span
                              className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border font-mono text-[10px] font-medium transition-colors ${
                                isSelected
                                  ? 'border-[#5CE1E6] bg-[#5CE1E6] text-[#060A0E]'
                                  : isCompleted
                                    ? 'border-[#5CE1E6]/60 bg-[#5CE1E6]/15 text-[#5CE1E6]'
                                    : 'border-white/15 bg-[#1D2936] text-[#8FA3B5]'
                              }`}
                            >
                              {index + 1}
                            </span>
                            <div
                              className={`h-px flex-1 ${
                                isSelected || isCompleted ? 'bg-[#5CE1E6]/40' : 'bg-white/10'
                              }`}
                            />
                            <span className="font-mono text-[10px] tracking-[0.14em] text-[#5CE1E6] uppercase">
                              {step.duration}
                            </span>
                          </div>

                          <p className="mt-5 font-mono text-[10px] tracking-[0.18em] text-[#8FA3B5] uppercase">
                            {step.code}
                          </p>

                          <h3
                            className="mt-1.5 text-[19px] font-medium leading-[1.2] text-[#E8F0F7]"
                            style={HEADING_FONT}
                          >
                            {step.title}
                          </h3>

                          <p className="mt-3 text-[13.5px] leading-[1.66] text-[#8FA3B5]">
                            {step.experience}
                          </p>
                        </div>

                        <div className="mt-6 border-t border-white/10 pt-3.5">
                          <p className="font-mono text-[10px] tracking-[0.14em] text-[#8FA3B5] uppercase">
                            Sensación
                          </p>
                          <p className="mt-1 text-[12.5px] text-[#E8F0F7]">{step.sensation}</p>
                        </div>
                      </button>
                    );
                  })}
                </motion.div>
              </AnimatePresence>

              {/* Active stage preparation bar */}
              <div className="mt-6 flex flex-col items-start justify-between gap-5 rounded-2xl border border-[#5CE1E6]/15 bg-[#090E14]/75 px-5 py-5 sm:flex-row sm:items-center sm:px-6">
                <div className="min-w-0">
                  <p className="font-mono text-[10px] tracking-[0.18em] text-[#5CE1E6] uppercase">
                    Preparación · {activeStep.code} — {activeStep.title}
                  </p>
                  <p className="mt-1.5 text-[14px] text-[#E8F0F7]">{activeStep.preparation}</p>
                </div>
                <button
                  type="button"
                  onClick={handleSelectTreatmentAndBook}
                  className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-lg border border-[#5CE1E6]/65 bg-[#5CE1E6]/10 px-5 py-3 font-mono text-[11px] font-medium tracking-[0.14em] text-[#E8F0F7] uppercase transition-all hover:border-[#5CE1E6] hover:bg-[#5CE1E6]/20 hover:shadow-[0_0_20px_rgba(92,225,230,0.25)]"
                >
                  <span>Elegir este tratamiento</span>
                  <ArrowRight className="h-3.5 w-3.5 text-[#5CE1E6]" strokeWidth={1.8} />
                </button>
              </div>
            </div>
          </section>

          {/* 4. TACTILE CONSOLE PANEL FOR PATIENT COMFORT PREFERENCES */}
          <section
            id="confort"
            className="scroll-mt-20 border-b border-white/10 bg-[#090E14] py-20 sm:py-24 lg:py-28"
          >
            <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
              <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
                {/* Left tactile toggle grid */}
                <div className="min-w-0 lg:col-span-7">
                  <p className="font-mono text-[10px] tracking-[0.2em] text-[#5CE1E6] uppercase sm:text-[11px]">
                    02 // Consola de confort sensorial
                  </p>
                  <h2
                    className="mt-3 text-[clamp(2rem,4vw,3.2rem)] leading-[1.08] font-medium tracking-[-0.025em] text-[#E8F0F7]"
                    style={HEADING_FONT}
                  >
                    Configura el ambiente de tu sala
                  </h2>
                  <p className="mt-4 max-w-[54ch] text-[15px] leading-[1.7] text-[#8FA3B5]">
                    Activa los parámetros que necesites para sentirte tranquilo. Tu perfil se
                    adjunta automáticamente a la reserva de diagnóstico 3D.
                  </p>

                  {/* Preset console strip */}
                  <div className="mt-6 flex flex-wrap items-center gap-2.5 border-b border-white/10 pb-5">
                    <span className="mr-1 font-mono text-[10px] tracking-[0.16em] text-[#8FA3B5] uppercase">
                      Perfiles:
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedComfortIds(['explicacion', 'senal-pausa'])}
                      className="cursor-pointer rounded-md border border-white/15 bg-[#111923] px-3 py-1.5 font-mono text-[10.5px] tracking-[0.08em] text-[#E8F0F7] transition-colors hover:border-[#5CE1E6]/50 hover:text-[#5CE1E6]"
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
                      className="cursor-pointer rounded-md border border-[#5CE1E6]/35 bg-[#5CE1E6]/10 px-3 py-1.5 font-mono text-[10.5px] tracking-[0.08em] text-[#5CE1E6] transition-colors hover:border-[#5CE1E6]/70 hover:bg-[#5CE1E6]/20"
                    >
                      Calma reforzada
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedComfortIds([])}
                      className="cursor-pointer rounded-md border border-transparent px-3 py-1.5 font-mono text-[10.5px] tracking-[0.08em] text-[#8FA3B5] transition-colors hover:border-white/15 hover:text-[#E8F0F7]"
                    >
                      Limpiar
                    </button>
                  </div>

                  {/* 6 Tactile Hardware-Style Toggle Cards */}
                  <div className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                    {COMFORT_PREFERENCES.map((pref) => {
                      const isSelected = selectedComfortIds.includes(pref.id);
                      return (
                        <button
                          key={pref.id}
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() => handleToggleComfort(pref.id)}
                          className={`group flex min-w-0 cursor-pointer flex-col justify-between rounded-2xl border p-5 text-left transition-all focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#5CE1E6] ${
                            isSelected
                              ? 'border-[#5CE1E6]/55 bg-[#111923] shadow-[0_0_26px_rgba(92,225,230,0.12),inset_0_1px_0_rgba(92,225,230,0.28)]'
                              : 'border-white/10 bg-[#111923]/60 hover:border-[#5CE1E6]/30 hover:bg-[#111923]'
                          }`}
                        >
                          <div className="flex w-full items-center justify-between gap-3">
                            <span
                              className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                                isSelected
                                  ? 'border-[#5CE1E6]/55 bg-[#5CE1E6]/15 text-[#5CE1E6] shadow-[0_0_14px_rgba(92,225,230,0.22)]'
                                  : 'border-white/12 bg-[#1D2936]/75 text-[#8FA3B5] group-hover:text-[#E8F0F7]'
                              }`}
                            >
                              <ComfortIcon name={pref.icon} className="h-[17px] w-[17px]" />
                            </span>

                            {/* Tactile console pill switch */}
                            <span
                              className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border p-0.5 transition-colors ${
                                isSelected
                                  ? 'border-[#5CE1E6]/70 bg-[#5CE1E6]/25'
                                  : 'border-white/15 bg-[#090E14]'
                              }`}
                              aria-hidden="true"
                            >
                              <motion.span
                                layout
                                transition={{ type: 'spring', stiffness: 520, damping: 34 }}
                                className={`h-4 w-4 rounded-full transition-colors ${
                                  isSelected
                                    ? 'ml-auto bg-[#5CE1E6] shadow-[0_0_10px_rgba(92,225,230,0.9)]'
                                    : 'mr-auto bg-[#8FA3B5]/70'
                                }`}
                              />
                            </span>
                          </div>

                          <div className="mt-5">
                            <p
                              className={`font-mono text-[9.5px] tracking-[0.16em] uppercase ${
                                isSelected ? 'text-[#5CE1E6]' : 'text-[#8FA3B5]'
                              }`}
                            >
                              {pref.channel} · {isSelected ? 'ACTIVO' : 'STANDBY'}
                            </p>
                            <p
                              className="mt-1.5 text-[15.5px] font-medium leading-snug text-[#E8F0F7]"
                              style={HEADING_FONT}
                            >
                              {pref.label}
                            </p>
                            <p className="mt-1.5 text-[13px] leading-[1.6] text-[#8FA3B5]">
                              {pref.description}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Right sticky live calibration console panel */}
                <aside
                  aria-label="Resumen de preferencias de confort"
                  className="min-w-0 rounded-2xl border border-[#5CE1E6]/25 bg-[#111923]/95 p-6 shadow-[0_24px_60px_rgba(0,0,0,0.55),0_0_40px_rgba(92,225,230,0.06)] backdrop-blur-xl sm:p-8 lg:sticky lg:top-24 lg:col-span-5"
                >
                  <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-4">
                    <span className="font-mono text-[10px] tracking-[0.18em] text-[#5CE1E6] uppercase">
                      Perfil activo
                    </span>
                    <span className="font-mono text-[11px] font-medium tracking-[0.14em] text-[#E8F0F7]">
                      0{selectedPreferences.length} / 0{COMFORT_PREFERENCES.length}
                    </span>
                  </div>

                  {/* 6-segment illuminated calibration meter */}
                  <div className="mt-4 grid grid-cols-6 gap-1.5" aria-hidden="true">
                    {COMFORT_PREFERENCES.map((pref, index) => {
                      const lit = index < selectedPreferences.length;
                      return (
                        <span
                          key={pref.id}
                          className={`h-1.5 rounded-full transition-all duration-300 ${
                            lit
                              ? 'bg-[#5CE1E6] shadow-[0_0_10px_rgba(92,225,230,0.75)]'
                              : 'bg-[#1D2936]'
                          }`}
                        />
                      );
                    })}
                  </div>

                  <h3
                    className="mt-6 text-[26px] leading-[1.14] font-medium tracking-[-0.02em] text-[#E8F0F7] sm:text-[28px]"
                    style={HEADING_FONT}
                  >
                    Tu sala lista antes de llegar
                  </h3>

                  <p className="mt-3 text-[13.5px] leading-[1.65] text-[#8FA3B5]">
                    Nuestro equipo revisa estos parámetros antes de recibirte para calibrar audio,
                    luz y pausas desde el primer minuto.
                  </p>

                  <div className="mt-6 border-t border-white/10 pt-4">
                    {selectedPreferences.length > 0 ? (
                      <ul className="divide-y divide-white/8">
                        <AnimatePresence initial={false}>
                          {selectedPreferences.map((pref) => (
                            <motion.li
                              key={pref.id}
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.2, ease: EASE_PRECISION }}
                              className="overflow-hidden"
                            >
                              <div className="flex items-center justify-between gap-3 py-2.5 text-[13.5px]">
                                <span className="flex min-w-0 items-center gap-2.5">
                                  <span
                                    className="inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-[#5CE1E6] shadow-[0_0_8px_rgba(92,225,230,0.85)]"
                                    aria-hidden="true"
                                  />
                                  <span className="truncate text-[#E8F0F7]">{pref.label}</span>
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleToggleComfort(pref.id)}
                                  aria-label={`Quitar ${pref.label}`}
                                  className="shrink-0 cursor-pointer rounded-md p-1 text-[#8FA3B5] transition-colors hover:bg-white/5 hover:text-[#5CE1E6]"
                                >
                                  <X className="h-3.5 w-3.5" strokeWidth={1.8} />
                                </button>
                              </div>
                            </motion.li>
                          ))}
                        </AnimatePresence>
                      </ul>
                    ) : (
                      <p className="py-3 text-[13.5px] leading-[1.65] text-[#8FA3B5]">
                        Sin ajustes adicionales seleccionados. Te recibiremos con nuestro entorno
                        estándar: luz regulada, silencio acústico y atención puntual.
                      </p>
                    )}
                  </div>

                  <div className="mt-5 rounded-xl border border-[#5CE1E6]/15 bg-[#090E14]/80 p-4">
                    <p className="font-mono text-[10px] tracking-[0.16em] text-[#8FA3B5] uppercase">
                      Tratamiento vinculado
                    </p>
                    <p className="mt-1 text-[17px] font-medium text-[#E8F0F7]" style={HEADING_FONT}>
                      {activeTreatment.name}
                    </p>
                    <p className="mt-0.5 font-mono text-[11px] text-[#5CE1E6]">
                      {activeTreatment.duration} · {activeTreatment.sessionsLabel}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleJumpToSection('agenda')}
                    className="mt-6 flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#5CE1E6] px-5 py-3 font-mono text-[11px] font-semibold tracking-[0.14em] text-[#060A0E] uppercase shadow-[0_0_24px_rgba(92,225,230,0.24)] transition-all hover:bg-[#82EBEF] hover:shadow-[0_0_32px_rgba(92,225,230,0.38)]"
                  >
                    <span>Adjuntar a mi diagnóstico 3D</span>
                    <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
                  </button>
                </aside>
              </div>
            </div>
          </section>

          {/* 5. DARK GLASS 3D DIAGNOSTIC APPOINTMENT FORM */}
          <section
            id="agenda"
            className="relative scroll-mt-20 overflow-hidden bg-[#0B121A] py-20 sm:py-24 lg:py-28"
          >
            <div
              className="pointer-events-none absolute inset-0"
              aria-hidden="true"
              style={{
                background:
                  'radial-gradient(ellipse 48% 50% at 24% 62%, rgba(92, 225, 230, 0.08), transparent 72%)',
              }}
            />

            <div className="relative mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
              <div className="max-w-[60ch]">
                <p className="font-mono text-[10px] tracking-[0.2em] text-[#5CE1E6] uppercase sm:text-[11px]">
                  03 // Agenda de diagnóstico 3D
                </p>
                <h2
                  className="mt-3 text-[clamp(2rem,4vw,3.2rem)] leading-[1.08] font-medium tracking-[-0.025em] text-[#E8F0F7]"
                  style={HEADING_FONT}
                >
                  Reserva tu escaneo y plan digital
                </h2>
                <p className="mt-4 text-[15px] leading-[1.7] text-[#8FA3B5]">
                  Incluye escucha de tus objetivos, captura óptica 3D y una hoja de ruta clara para
                  evaluar con tranquilidad desde casa.
                </p>
              </div>

              <div className="mt-12 grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
                {/* Left dark-glass summary card showing patient comfort profile & treatment */}
                <div className="min-w-0 rounded-2xl border border-[#5CE1E6]/20 bg-[#111923]/90 p-6 shadow-[0_20px_50px_rgba(0,0,0,0.45)] backdrop-blur-xl sm:p-8 lg:col-span-5">
                  <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3.5">
                    <p className="font-mono text-[10px] tracking-[0.18em] text-[#5CE1E6] uppercase">
                      Resumen del paciente
                    </p>
                    <span className="font-mono text-[10px] tracking-[0.14em] text-[#8FA3B5] uppercase">
                      {activeClinicInfo.code}
                    </span>
                  </div>

                  <dl className="mt-5 space-y-5">
                    <div className="border-b border-white/8 pb-4">
                      <dt className="font-mono text-[10px] tracking-[0.16em] text-[#8FA3B5] uppercase">
                        Sede seleccionada
                      </dt>
                      <dd
                        className="mt-1 text-[21px] font-medium text-[#E8F0F7]"
                        style={HEADING_FONT}
                      >
                        {activeClinicInfo.id}
                      </dd>
                      <p className="mt-1 text-[12.5px] text-[#8FA3B5]">{activeClinicInfo.zone}</p>
                      <p className="mt-0.5 font-mono text-[11px] text-[#8FA3B5]">
                        {activeClinicInfo.hoursWeek}
                      </p>
                    </div>

                    <div className="border-b border-white/8 pb-4">
                      <dt className="font-mono text-[10px] tracking-[0.16em] text-[#8FA3B5] uppercase">
                        Tratamiento
                      </dt>
                      <dd
                        className="mt-1 text-[21px] font-medium text-[#E8F0F7]"
                        style={HEADING_FONT}
                      >
                        {activeTreatment.name}
                      </dd>
                      <p className="mt-1 font-mono text-[11px] text-[#5CE1E6]">
                        {activeTreatment.duration} · {activeTreatment.sessionsLabel}
                      </p>
                    </div>

                    <div className="border-b border-white/8 pb-4">
                      <dt className="font-mono text-[10px] tracking-[0.16em] text-[#8FA3B5] uppercase">
                        Turno preferido
                      </dt>
                      <dd className="mt-1 flex flex-wrap items-baseline justify-between gap-2 text-[14px] text-[#E8F0F7]">
                        <span className="font-medium">{activeShiftOption.id}</span>
                        <span className="font-mono text-[12px] text-[#5CE1E6]">
                          {activeShiftOption.range}
                        </span>
                      </dd>
                    </div>

                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <dt className="font-mono text-[10px] tracking-[0.16em] text-[#8FA3B5] uppercase">
                          Perfil de confort
                        </dt>
                        <button
                          type="button"
                          onClick={() => handleJumpToSection('confort')}
                          className="cursor-pointer font-mono text-[10.5px] tracking-[0.08em] text-[#5CE1E6] underline decoration-[#5CE1E6]/40 underline-offset-4 transition-colors hover:decoration-[#5CE1E6]"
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
                                className="inline-flex items-center gap-1.5 rounded-md border border-[#5CE1E6]/30 bg-[#5CE1E6]/10 px-2.5 py-1 font-mono text-[10.5px] text-[#E8F0F7]"
                              >
                                <span
                                  className="h-1.5 w-1.5 rounded-full bg-[#5CE1E6]"
                                  aria-hidden="true"
                                />
                                {pref.shortTag}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <p className="text-[13px] text-[#8FA3B5]">
                            Ambiente estándar sereno (sin ajustes adicionales).
                          </p>
                        )}
                      </dd>
                    </div>
                  </dl>
                </div>

                {/* Right interactive dark-glass form OR confirmed welcome folio */}
                <div className="min-w-0 lg:col-span-7">
                  <AnimatePresence mode="wait">
                    {submission &&
                    submittedTreatment &&
                    submittedClinicInfo &&
                    submittedShiftOption ? (
                      <motion.div
                        key="folio-confirmed"
                        role="status"
                        aria-live="polite"
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.3, ease: EASE_PRECISION }}
                        className="rounded-2xl border border-[#5CE1E6]/45 bg-[#111923] p-6 shadow-[0_24px_60px_rgba(0,0,0,0.55),0_0_48px_rgba(92,225,230,0.1)] sm:p-10"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                          <span className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.18em] text-[#5CE1E6] uppercase">
                            <Check className="h-3.5 w-3.5" strokeWidth={2.2} />
                            Folio de diagnóstico confirmado
                          </span>
                          <span className="rounded-md border border-[#5CE1E6]/35 bg-[#5CE1E6]/10 px-2.5 py-1 font-mono text-[11px] font-medium tracking-[0.14em] text-[#E8F0F7]">
                            {submission.folio}
                          </span>
                        </div>

                        <h3
                          className="mt-7 text-[clamp(1.85rem,3.5vw,2.65rem)] leading-[1.1] font-medium tracking-[-0.025em] text-[#E8F0F7]"
                          style={HEADING_FONT}
                        >
                          Te esperamos con calma,{' '}
                          <span className="text-[#5CE1E6]">{submittedFirstName}</span>
                        </h3>

                        <p className="mt-4 max-w-[54ch] text-[14.5px] leading-[1.7] text-[#8FA3B5]">
                          Hemos guardado tu solicitud de diagnóstico 3D para nuestra sede de{' '}
                          <span className="font-medium text-[#E8F0F7]">
                            {submittedClinicInfo.id}
                          </span>
                          . En una clínica real, nuestro equipo te escribiría al{' '}
                          <span className="font-mono text-[13px] text-[#5CE1E6]">
                            {submission.phone}
                          </span>{' '}
                          para confirmar la hora exacta.
                        </p>

                        <div className="mt-8 grid grid-cols-1 gap-x-8 gap-y-5 border-y border-white/10 py-6 sm:grid-cols-2">
                          <div>
                            <p className="font-mono text-[10px] tracking-[0.16em] text-[#8FA3B5] uppercase">
                              Paciente
                            </p>
                            <p className="mt-1 text-[14.5px] text-[#E8F0F7]">
                              {submission.fullName}
                            </p>
                          </div>
                          <div>
                            <p className="font-mono text-[10px] tracking-[0.16em] text-[#8FA3B5] uppercase">
                              Sede y turno
                            </p>
                            <p className="mt-1 text-[14.5px] text-[#E8F0F7]">
                              {submittedClinicInfo.id} · {submittedShiftOption.id} (
                              {submittedShiftOption.range})
                            </p>
                          </div>
                          <div className="sm:col-span-2">
                            <p className="font-mono text-[10px] tracking-[0.16em] text-[#8FA3B5] uppercase">
                              Tratamiento seleccionado
                            </p>
                            <p
                              className="mt-1 text-[21px] font-medium text-[#E8F0F7]"
                              style={HEADING_FONT}
                            >
                              {submittedTreatment.name}
                            </p>
                            <p className="mt-0.5 font-mono text-[11px] text-[#5CE1E6]">
                              Duración orientativa: {submittedTreatment.duration} ·{' '}
                              {submittedTreatment.sessionsLabel}
                            </p>
                          </div>
                        </div>

                        <div className="mt-6">
                          <p className="font-mono text-[10px] tracking-[0.18em] text-[#8FA3B5] uppercase">
                            Preferencias de confort guardadas ({submittedPreferences.length})
                          </p>
                          {submittedPreferences.length > 0 ? (
                            <ul className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                              {submittedPreferences.map((pref) => (
                                <li
                                  key={pref.id}
                                  className="flex items-center gap-2.5 rounded-xl border border-[#5CE1E6]/25 bg-[#090E14]/80 px-3.5 py-2.5 text-[13px] text-[#E8F0F7]"
                                >
                                  <Check
                                    className="h-3.5 w-3.5 shrink-0 text-[#5CE1E6]"
                                    strokeWidth={2}
                                  />
                                  <span className="min-w-0">{pref.label}</span>
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <p className="mt-2 text-[13.5px] text-[#8FA3B5]">
                              Ambiente estándar de Dentive 3D: iluminación regulada, silencio
                              acústico y atención puntual sin sala de espera concurrida.
                            </p>
                          )}
                        </div>

                        <div className="mt-8 flex flex-wrap items-center gap-4">
                          <button
                            type="button"
                            onClick={() => setSubmission(null)}
                            className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#5CE1E6]/55 bg-[#5CE1E6]/10 px-5 py-3 font-mono text-[11px] font-medium tracking-[0.14em] text-[#E8F0F7] uppercase transition-colors hover:border-[#5CE1E6] hover:bg-[#5CE1E6]/20"
                          >
                            <RotateCcw className="h-3.5 w-3.5 text-[#5CE1E6]" strokeWidth={1.8} />
                            <span>Modificar solicitud</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleJumpToSection('recorrido')}
                            className="cursor-pointer font-mono text-[11px] tracking-[0.12em] text-[#8FA3B5] uppercase underline decoration-white/25 underline-offset-4 transition-colors hover:text-[#E8F0F7] hover:decoration-[#5CE1E6]"
                          >
                            Ver otro tratamiento
                          </button>
                        </div>
                      </motion.div>
                    ) : (
                      <motion.form
                        key="booking-form"
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.25, ease: EASE_PRECISION }}
                        onSubmit={handleBookingSubmit}
                        noValidate
                        className="rounded-2xl border border-[#5CE1E6]/15 bg-[#111923]/90 p-6 shadow-[0_24px_60px_rgba(0,0,0,0.5)] backdrop-blur-xl sm:p-8"
                      >
                        {/* 1. Clinic choice */}
                        <fieldset>
                          <legend className="font-mono text-[10px] tracking-[0.18em] text-[#8FA3B5] uppercase">
                            01 · Elige tu sede en Lima
                          </legend>
                          <div className="mt-3 grid grid-cols-2 gap-3">
                            {CLINICS.map((item) => {
                              const isSelected = clinic === item.id;
                              return (
                                <button
                                  key={item.id}
                                  type="button"
                                  aria-pressed={isSelected}
                                  onClick={() => setClinic(item.id)}
                                  className={`flex min-w-0 cursor-pointer flex-col items-start rounded-xl border px-4 py-3.5 text-left transition-all focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#5CE1E6] ${
                                    isSelected
                                      ? 'border-[#5CE1E6]/65 bg-[#1D2936] text-[#E8F0F7] shadow-[0_0_20px_rgba(92,225,230,0.14)]'
                                      : 'border-white/10 bg-[#090E14]/80 text-[#8FA3B5] hover:border-[#5CE1E6]/35 hover:text-[#E8F0F7]'
                                  }`}
                                >
                                  <span
                                    className="text-[17px] font-medium leading-none text-[#E8F0F7]"
                                    style={HEADING_FONT}
                                  >
                                    {item.id}
                                  </span>
                                  <span
                                    className={`mt-1.5 font-mono text-[10.5px] ${
                                      isSelected ? 'text-[#5CE1E6]' : 'text-[#8FA3B5]'
                                    }`}
                                  >
                                    {item.shortZone}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </fieldset>

                        {/* 2. Treatment choice */}
                        <div className="mt-7">
                          <label
                            htmlFor="dentive-treatment"
                            className="block font-mono text-[10px] tracking-[0.18em] text-[#8FA3B5] uppercase"
                          >
                            02 · Tratamiento de interés
                          </label>
                          <select
                            id="dentive-treatment"
                            value={activeTreatmentId}
                            onChange={(e) => handleSelectTreatment(e.target.value as TreatmentId)}
                            style={{ colorScheme: 'dark' }}
                            className="mt-2.5 min-h-[48px] w-full rounded-xl border border-white/15 bg-[#090E14] px-4 text-[14.5px] text-[#E8F0F7] transition-colors focus:border-[#5CE1E6] focus:outline-none focus:ring-1 focus:ring-[#5CE1E6]/50"
                          >
                            {TREATMENTS.map((treatment) => (
                              <option key={treatment.id} value={treatment.id}>
                                {treatment.name} ({treatment.duration})
                              </option>
                            ))}
                          </select>
                        </div>

                        {/* 3. Preferred shift */}
                        <fieldset className="mt-7">
                          <legend className="font-mono text-[10px] tracking-[0.18em] text-[#8FA3B5] uppercase">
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
                                  className={`cursor-pointer rounded-xl border px-3.5 py-3 text-left transition-all focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#5CE1E6] ${
                                    isSelected
                                      ? 'border-[#5CE1E6]/65 bg-[#1D2936] text-[#E8F0F7] shadow-[0_0_18px_rgba(92,225,230,0.12)]'
                                      : 'border-white/10 bg-[#090E14]/80 text-[#8FA3B5] hover:border-[#5CE1E6]/35 hover:text-[#E8F0F7]'
                                  }`}
                                >
                                  <p className="text-[13.5px] font-medium text-[#E8F0F7]">
                                    {option.id}
                                  </p>
                                  <p
                                    className={`mt-0.5 font-mono text-[10.5px] ${
                                      isSelected ? 'text-[#5CE1E6]' : 'text-[#8FA3B5]'
                                    }`}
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
                              className="block font-mono text-[10px] tracking-[0.18em] text-[#8FA3B5] uppercase"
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
                              className="mt-2.5 min-h-[48px] w-full rounded-xl border border-white/15 bg-[#090E14] px-4 text-[14.5px] text-[#E8F0F7] placeholder:text-[#6F8599] transition-colors focus:border-[#5CE1E6] focus:outline-none focus:ring-1 focus:ring-[#5CE1E6]/50"
                            />
                          </div>

                          <div>
                            <label
                              htmlFor="dentive-phone"
                              className="block font-mono text-[10px] tracking-[0.18em] text-[#8FA3B5] uppercase"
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
                              className="mt-2.5 min-h-[48px] w-full rounded-xl border border-white/15 bg-[#090E14] px-4 text-[14.5px] text-[#E8F0F7] placeholder:text-[#6F8599] transition-colors focus:border-[#5CE1E6] focus:outline-none focus:ring-1 focus:ring-[#5CE1E6]/50"
                            />
                          </div>
                        </div>

                        {formError && (
                          <p
                            role="alert"
                            className="mt-5 rounded-lg border-l-2 border-[#F59E0B] bg-[#F59E0B]/10 px-4 py-2.5 text-[13px] text-[#FDE68A]"
                          >
                            {formError}
                          </p>
                        )}

                        <div className="mt-7 border-t border-white/10 pt-5">
                          <p className="text-[12.5px] text-[#8FA3B5]">
                            {selectedPreferences.length > 0
                              ? `Se adjuntará${selectedPreferences.length === 1 ? '' : 'n'} automáticamente ${selectedPreferences.length} preferencia${selectedPreferences.length === 1 ? '' : 's'} de confort a tu folio.`
                              : 'Puedes añadir preferencias de confort arriba antes o después de revisar tu solicitud.'}
                          </p>

                          <button
                            type="submit"
                            className="mt-5 flex min-h-[50px] w-full cursor-pointer items-center justify-center gap-2.5 rounded-xl bg-[#5CE1E6] px-6 py-3.5 font-mono text-[11px] font-semibold tracking-[0.15em] text-[#060A0E] uppercase shadow-[0_0_26px_rgba(92,225,230,0.26)] transition-all hover:bg-[#82EBEF] hover:shadow-[0_0_34px_rgba(92,225,230,0.42)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5CE1E6] focus-visible:ring-offset-2 focus-visible:ring-offset-[#111923]"
                          >
                            <span>Confirmar solicitud de diagnóstico 3D</span>
                            <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
                          </button>

                          <p className="mt-3 text-center font-mono text-[10px] tracking-[0.08em] text-[#8FA3B5]">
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

        {/* 6. DEEP OBSIDIAN FOOTER (pb-24 clearance for ShowcaseFloatingBar) */}
        <footer
          id="sedes"
          className="scroll-mt-20 border-t border-white/10 bg-[#060A0E] pb-24 pt-16 text-[#E8F0F7] sm:pt-20"
        >
          <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
            <div className="grid grid-cols-1 gap-8 pb-12 lg:grid-cols-12 lg:items-end">
              <div className="min-w-0 lg:col-span-6">
                <p
                  className="text-[28px] font-semibold leading-none tracking-[0.22em] text-[#E8F0F7] uppercase sm:text-[34px]"
                  style={HEADING_FONT}
                >
                  DENTIVE <span className="text-[#5CE1E6]">·</span> 3D
                </p>
                <p className="mt-3 max-w-[42ch] text-[14px] leading-[1.7] text-[#8FA3B5]">
                  Odontología digital, ortodoncia invisible y diagnóstico tridimensional en espacios
                  silenciosos de precisión clínica.
                </p>
              </div>
              <div className="lg:col-span-6 lg:justify-self-end">
                <button
                  type="button"
                  onClick={() => handleJumpToSection('agenda')}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#5CE1E6]/55 bg-[#5CE1E6]/10 px-5 py-3 font-mono text-[11px] font-medium tracking-[0.14em] text-[#E8F0F7] uppercase shadow-[0_0_20px_rgba(92,225,230,0.14)] transition-all hover:border-[#5CE1E6] hover:bg-[#5CE1E6]/20"
                >
                  <span>Solicitar diagnóstico 3D</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#5CE1E6]" strokeWidth={1.8} />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-10 border-t border-white/10 pt-10 sm:grid-cols-3">
              {CLINICS.map((item) => (
                <div key={item.id} className="min-w-0">
                  <p className="flex items-center gap-2 font-mono text-[10px] tracking-[0.18em] text-[#5CE1E6] uppercase">
                    <MapPin className="h-3 w-3 shrink-0" strokeWidth={1.8} />
                    <span>
                      Sede {item.id} · {item.code}
                    </span>
                  </p>
                  <p className="mt-3 text-[14px] text-[#E8F0F7]">{item.zone}</p>
                  <p className="mt-1.5 font-mono text-[12px] text-[#8FA3B5]">{item.hoursWeek}</p>
                  <p className="font-mono text-[12px] text-[#8FA3B5]">{item.hoursSat}</p>
                  <p className="mt-2 text-[12px] text-[#8FA3B5]/85">{item.note}</p>
                </div>
              ))}

              <div className="min-w-0">
                <p className="font-mono text-[10px] tracking-[0.18em] text-[#5CE1E6] uppercase">
                  Navegación
                </p>
                <ul className="mt-3 space-y-2.5 text-[13.5px] text-[#8FA3B5]">
                  <li>
                    <a
                      href="#recorrido"
                      onClick={(e) => {
                        e.preventDefault();
                        handleJumpToSection('recorrido');
                      }}
                      className="transition-colors hover:text-[#E8F0F7]"
                    >
                      Recorrido de tratamiento 3D
                    </a>
                  </li>
                  <li>
                    <a
                      href="#confort"
                      onClick={(e) => {
                        e.preventDefault();
                        handleJumpToSection('confort');
                      }}
                      className="transition-colors hover:text-[#E8F0F7]"
                    >
                      Consola de confort sensorial
                    </a>
                  </li>
                  <li>
                    <a
                      href="#agenda"
                      onClick={(e) => {
                        e.preventDefault();
                        handleJumpToSection('agenda');
                      }}
                      className="transition-colors hover:text-[#E8F0F7]"
                    >
                      Agenda de diagnóstico 3D
                    </a>
                  </li>
                </ul>
              </div>
            </div>

            <div className="mt-14 flex flex-col gap-3 border-t border-white/10 pt-6 text-[11.5px] text-[#8FA3B5] sm:flex-row sm:items-center sm:justify-between">
              <span>Dentive · 3D · Miraflores &amp; San Isidro, Lima</span>
              <span className="font-mono text-[10.5px] tracking-[0.08em] text-[#5CE1E6]/85">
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
