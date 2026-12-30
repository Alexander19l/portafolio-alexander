'use client';

import React, { useMemo, useState } from 'react';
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
  icon: 'headphones' | 'message' | 'hand' | 'clock' | 'sun' | 'feather';
}

interface ClinicInfo {
  id: ClinicId;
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
    lead: 'Planificamos tu sonrisa con calma sobre tu propia fotografía y un escaneo tridimensional antes de realizar cualquier cambio definitivo.',
    steps: [
      {
        code: 'Sesión 01',
        duration: '45 min',
        title: 'Conversación y escaneo 3D',
        experience:
          'Nos cuentas qué te gusta de tu sonrisa y qué te gustaría suavizar. Tomamos fotografías con luz natural y un escaneo rápido con una cámara ligera, sin pastas incómodas.',
        sensation: 'Sin anestesia · Totalmente digital',
        preparation: 'Acude siguiendo tu rutina habitual; no requieres preparación previa.',
      },
      {
        code: 'Sesión 02',
        duration: '50 min',
        title: 'Propuesta visual en pantalla',
        experience:
          'Revisamos juntos una vista tridimensional adaptada a las proporciones de tu rostro y tu expresión al reír. Ajustamos cada detalle contigo hasta sentir que se ve natural.',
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
    shortName: 'Ortodoncia',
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
          'Elegimos juntos un matiz cálido y natural bajo luz de ventana, respetando tus rasgos y edad. Registramos la forma de tus dientes de manera completamente digital.',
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
          'Unimos cada pieza con cuidado bajo iluminación cálida y revisamos tu mordida con precisión para que al hablar y comer todo se sienta propio desde el inicio.',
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
          'Escuchamos tu historia dental y cualquier molestia actual en un ambiente libre de juicios. Realizamos un estudio digital 3D pausado para tener una visión completa.',
        sensation: 'Escucha empática · Sin prisas',
        preparation: 'Si cuentas con estudios previos recientes, puedes traerlos o enviarlos luego.',
      },
      {
        code: 'Sesión 02',
        duration: '45 min',
        title: 'Plan comprensible por fases',
        experience:
          'Te entregamos una hoja de ruta ordenada por prioridad, con tiempos honestos y explicaciones sencillas para que decidas exactamente cómo y cuándo avanzar.',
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
    shortTag: 'Música tranquila',
    icon: 'headphones',
  },
  {
    id: 'explicacion',
    label: 'Explicación paso a paso',
    description: 'Te contamos en lenguaje simple qué ocurrirá antes de iniciar cada paso.',
    shortTag: 'Paso a paso',
    icon: 'message',
  },
  {
    id: 'senal-pausa',
    label: 'Señal manual de pausa',
    description: 'Al levantar tu mano nos detenemos de inmediato y te damos el tiempo necesario.',
    shortTag: 'Señal de pausa',
    icon: 'hand',
  },
  {
    id: 'sesion-60',
    label: 'Sesión sin apuros (60 min)',
    description: 'Reservamos un bloque extendido para conversar, descansar y avanzar sin prisa.',
    shortTag: 'Bloque de 60 min',
    icon: 'clock',
  },
  {
    id: 'iluminacion',
    label: 'Iluminación cálida tenue',
    description: 'Ajustamos la intensidad de las lámparas y ofrecemos lentes suaves para proteger tus ojos.',
    shortTag: 'Luz cálida tenue',
    icon: 'sun',
  },
  {
    id: 'sedacion',
    label: 'Evaluación de sedación consciente',
    description: 'Conversamos con calma sobre opciones supervisadas de relajación si sientes mucha ansiedad.',
    shortTag: 'Evaluación de sedación',
    icon: 'feather',
  },
];

const CLINICS: ClinicInfo[] = [
  {
    id: 'Miraflores',
    zone: 'Zona Calle Dos de Mayo, Miraflores · Lima',
    hoursWeek: 'Lun – Vie · 09:00 a 19:30',
    hoursSat: 'Sáb · 09:00 a 14:00',
    note: 'Recepción privada y estacionamiento cercano.',
  },
  {
    id: 'San Isidro',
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
      return <Headphones className={className} strokeWidth={1.45} />;
    case 'message':
      return <MessageSquareText className={className} strokeWidth={1.45} />;
    case 'hand':
      return <Hand className={className} strokeWidth={1.45} />;
    case 'clock':
      return <Clock className={className} strokeWidth={1.45} />;
    case 'sun':
      return <Sun className={className} strokeWidth={1.45} />;
    case 'feather':
      return <Feather className={className} strokeWidth={1.45} />;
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
    handleJumpToSection('diagnostico');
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
    <div
      className="min-h-screen w-full overflow-x-clip bg-[#F4F1EC] text-[#21211E] selection:bg-[#3D423A] selection:text-[#F4F1EC]"
      style={{ fontFamily: 'var(--font-jakarta), sans-serif' }}
    >
      {/* 1. SERENE LUXURY HEADER */}
      <header className="sticky top-0 z-40 border-b border-[#21211E]/10 bg-[#F4F1EC]/92 backdrop-blur-md">
        <div className="mx-auto flex h-[72px] max-w-[1280px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-12">
          <a
            href="#inicio"
            onClick={(e) => {
              e.preventDefault();
              handleJumpToSection('inicio');
            }}
            className="flex min-w-0 items-baseline gap-3 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-[#3D423A]"
            aria-label="Dentive Dental Boutique, ir al inicio"
          >
            <span
              className="whitespace-nowrap text-[23px] leading-none tracking-[0.2em] text-[#21211E] uppercase sm:text-[26px]"
              style={{ fontFamily: 'var(--font-instrument), Georgia, serif' }}
            >
              Dentive
            </span>
            <span className="hidden whitespace-nowrap font-mono text-[10px] tracking-[0.18em] text-[#5C5850] uppercase sm:inline">
              Dental Boutique
            </span>
          </a>

          <nav className="hidden items-center gap-8 md:flex" aria-label="Navegación principal">
            <button
              type="button"
              onClick={() => handleJumpToSection('tratamientos')}
              className="cursor-pointer whitespace-nowrap text-[11px] font-medium tracking-[0.18em] text-[#555148] uppercase transition-colors hover:text-[#21211E] focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-[#3D423A]"
            >
              Recorrido 3D
            </button>
            <button
              type="button"
              onClick={() => handleJumpToSection('confort')}
              className="cursor-pointer whitespace-nowrap text-[11px] font-medium tracking-[0.18em] text-[#555148] uppercase transition-colors hover:text-[#21211E] focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-[#3D423A]"
            >
              Confort
            </button>
            <button
              type="button"
              onClick={() => handleJumpToSection('sedes')}
              className="cursor-pointer whitespace-nowrap text-[11px] font-medium tracking-[0.18em] text-[#555148] uppercase transition-colors hover:text-[#21211E] focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-[#3D423A]"
            >
              Sedes
            </button>
          </nav>

          <div className="flex shrink-0 items-center gap-3">
            <button
              type="button"
              onClick={() => handleJumpToSection('diagnostico')}
              className="hidden cursor-pointer whitespace-nowrap border border-[#3D423A] bg-[#3D423A] px-5 py-2.5 text-[11px] font-medium tracking-[0.18em] text-[#F4F1EC] uppercase transition-colors hover:bg-[#2F332C] focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-[#3D423A] md:inline-flex md:items-center md:gap-2"
            >
              <span>Diagnóstico 3D</span>
              <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="dentive-mobile-nav"
              aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center border border-[#21211E]/18 text-[#21211E] transition-colors hover:border-[#3D423A] md:hidden"
            >
              {mobileMenuOpen ? (
                <X className="h-4 w-4" strokeWidth={1.5} />
              ) : (
                <Menu className="h-4 w-4" strokeWidth={1.5} />
              )}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div
            id="dentive-mobile-nav"
            className="border-t border-[#21211E]/10 bg-[#F4F1EC] px-5 pb-6 pt-4 md:hidden"
          >
            <div className="flex flex-col divide-y divide-[#21211E]/10">
              <button
                type="button"
                onClick={() => handleJumpToSection('tratamientos')}
                className="flex cursor-pointer items-center justify-between py-3.5 text-left text-[12px] tracking-[0.16em] text-[#21211E] uppercase"
              >
                <span>Recorrido 3D</span>
                <ArrowRight className="h-3.5 w-3.5 text-[#5C5850]" strokeWidth={1.4} />
              </button>
              <button
                type="button"
                onClick={() => handleJumpToSection('confort')}
                className="flex cursor-pointer items-center justify-between py-3.5 text-left text-[12px] tracking-[0.16em] text-[#21211E] uppercase"
              >
                <span>Preferencias de confort</span>
                <ArrowRight className="h-3.5 w-3.5 text-[#5C5850]" strokeWidth={1.4} />
              </button>
              <button
                type="button"
                onClick={() => handleJumpToSection('sedes')}
                className="flex cursor-pointer items-center justify-between py-3.5 text-left text-[12px] tracking-[0.16em] text-[#21211E] uppercase"
              >
                <span>Sedes Lima</span>
                <ArrowRight className="h-3.5 w-3.5 text-[#5C5850]" strokeWidth={1.4} />
              </button>
            </div>
            <button
              type="button"
              onClick={() => handleJumpToSection('diagnostico')}
              className="mt-5 flex w-full cursor-pointer items-center justify-center gap-2 bg-[#3D423A] px-5 py-3.5 text-[11px] font-medium tracking-[0.18em] text-[#F4F1EC] uppercase"
            >
              <span>Diagnóstico 3D</span>
              <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
            </button>
            <p className="mt-4 font-mono text-[10px] tracking-[0.14em] text-[#5C5850] uppercase">
              Miraflores · San Isidro, Lima
            </p>
          </div>
        )}
      </header>

      <main>
        {/* 2. CALM ARCHITECTURAL HERO */}
        <section
          id="inicio"
          className="scroll-mt-20 border-b border-[#21211E]/10 bg-[#F4F1EC] pb-16 pt-8 sm:pb-24 sm:pt-12 lg:pb-28 lg:pt-16"
        >
          <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
            {/* Discreet editorial index strip */}
            <div className="mb-8 flex flex-wrap items-center justify-between gap-2 border-b border-[#21211E]/10 pb-3.5 sm:mb-12">
              <p className="font-mono text-[10px] tracking-[0.18em] text-[#5C5850] uppercase sm:text-[11px]">
                Miraflores · San Isidro, Lima
              </p>
              <p className="font-mono text-[10px] tracking-[0.18em] text-[#5C5850] uppercase sm:text-[11px]">
                Estética &amp; Odontología 3D
              </p>
            </div>

            <div className="grid grid-cols-1 items-end gap-10 lg:grid-cols-12 lg:gap-14">
              {/* Left editorial column */}
              <div className="min-w-0 lg:col-span-5">
                <h1
                  className="text-[clamp(2.6rem,5.2vw,4.5rem)] leading-[1.03] font-normal tracking-[-0.02em] text-[#21211E]"
                  style={{ fontFamily: 'var(--font-instrument), Georgia, serif' }}
                >
                  Odontología <em className="italic text-[#3D423A]">serena</em> diseñada en tres
                  dimensiones
                </h1>

                <p className="mt-6 max-w-[40ch] text-[15px] leading-[1.75] text-[#555148] sm:text-[16px]">
                  Planificación digital visible antes de empezar, escaneo cómodo sin moldes y un
                  entorno pensado para que cada visita transcurra en silencio y sin apuros.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4">
                  <button
                    type="button"
                    onClick={() => handleJumpToSection('diagnostico')}
                    className="inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-2.5 bg-[#3D423A] px-7 py-3.5 text-[11px] font-medium tracking-[0.18em] text-[#F4F1EC] uppercase transition-colors hover:bg-[#2F332C] focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-[#3D423A]"
                  >
                    <span>Agendar diagnóstico 3D</span>
                    <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleJumpToSection('tratamientos')}
                    className="cursor-pointer border-b border-[#B9A891] pb-1 text-[12px] tracking-[0.12em] text-[#21211E] uppercase transition-colors hover:border-[#3D423A] hover:text-[#3D423A]"
                  >
                    Explorar recorridos
                  </button>
                </div>

                {/* Subtle clinic districts caption */}
                <div className="mt-10 grid grid-cols-2 gap-4 border-t border-[#21211E]/12 pt-5 sm:mt-12">
                  <div>
                    <p className="font-mono text-[10px] tracking-[0.16em] text-[#5C5850] uppercase">
                      San Isidro
                    </p>
                    <p className="mt-1 text-[13px] text-[#21211E]">Zona Av. Camino Real</p>
                  </div>
                  <div className="border-l border-[#21211E]/12 pl-4">
                    <p className="font-mono text-[10px] tracking-[0.16em] text-[#5C5850] uppercase">
                      Miraflores
                    </p>
                    <p className="mt-1 text-[13px] text-[#21211E]">Zona Calle Dos de Mayo</p>
                  </div>
                </div>
              </div>

              {/* Right architectural hero photograph */}
              <figure className="min-w-0 lg:col-span-7">
                <div className="aspect-[16/10] w-full overflow-hidden border border-[#21211E]/10 bg-[#E8E2D8]">
                  <img
                    src={HERO_IMAGE_PATH}
                    alt="Sala de recepción en piedra travertino, madera de roble y luz natural en Dentive Dental Boutique"
                    className="h-full w-full object-cover object-center"
                  />
                </div>
                <figcaption className="mt-3 flex flex-wrap items-center justify-between gap-2 border-b border-[#21211E]/10 pb-3 text-[11px] text-[#5C5850]">
                  <span>Fig. 01 — Sala en travertino apomazado y roble natural</span>
                  <span className="font-mono text-[10px] tracking-[0.14em] uppercase">
                    Luz de día · Sin espera
                  </span>
                </figcaption>
              </figure>
            </div>

            {/* Quiet architectural principles strip */}
            <div className="mt-12 grid grid-cols-1 gap-6 border-t border-[#21211E]/12 pt-8 sm:mt-16 sm:grid-cols-3 sm:gap-0">
              <div className="min-w-0 sm:pr-8">
                <p className="font-mono text-[10px] tracking-[0.18em] text-[#84725B] uppercase">
                  01 / Escaneo digital
                </p>
                <p className="mt-2 text-[14px] leading-[1.6] text-[#3F3C35]">
                  Capturamos tu sonrisa con una cámara ligera en pocos minutos, sin pastas ni moldes.
                </p>
              </div>
              <div className="min-w-0 border-t border-[#21211E]/10 pt-5 sm:border-l sm:border-t-0 sm:px-8 sm:pt-0">
                <p className="font-mono text-[10px] tracking-[0.18em] text-[#84725B] uppercase">
                  02 / Vista previa 3D
                </p>
                <p className="mt-2 text-[14px] leading-[1.6] text-[#3F3C35]">
                  Observas el plan y puedes probar una versión temporal antes de decidir cada paso.
                </p>
              </div>
              <div className="min-w-0 border-t border-[#21211E]/10 pt-5 sm:border-l sm:border-t-0 sm:pl-8 sm:pt-0">
                <p className="font-mono text-[10px] tracking-[0.18em] text-[#84725B] uppercase">
                  03 / Atención sin ansiedad
                </p>
                <p className="mt-2 text-[14px] leading-[1.6] text-[#3F3C35]">
                  Un paciente por bloque, luz regulable y preferencias de confort que tú eliges antes.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 3. INTERACTIVE 3D TREATMENT TIMELINE EXPLORER */}
        <section
          id="tratamientos"
          className="scroll-mt-20 border-b border-[#21211E]/10 bg-[#EFEBE3] py-20 sm:py-24 lg:py-28"
        >
          <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
            <div className="grid grid-cols-1 items-end gap-6 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <p className="font-mono text-[10px] tracking-[0.2em] text-[#5C5850] uppercase sm:text-[11px]">
                  01 — Recorrido de tratamiento 3D
                </p>
                <h2
                  className="mt-3 text-[clamp(2rem,4vw,3.35rem)] leading-[1.07] font-normal tracking-[-0.015em] text-[#21211E]"
                  style={{ fontFamily: 'var(--font-instrument), Georgia, serif' }}
                >
                  Conoce cada etapa <em className="italic text-[#3D423A]">antes</em> de sentarte
                </h2>
              </div>
              <p className="max-w-[44ch] text-[14px] leading-[1.7] text-[#555148] lg:col-span-5 lg:justify-self-end">
                Selecciona un tratamiento para explorar su duración estimada, nivel de confort y qué
                sentirás en cada sesión, explicado en palabras sencillas.
              </p>
            </div>

            {/* Treatment switcher */}
            <div
              role="tablist"
              aria-label="Tratamientos dentales"
              className="mt-10 grid grid-cols-1 border border-[#21211E]/15 bg-[#F4F1EC] sm:grid-cols-2 lg:grid-cols-4"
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
                    className={`group flex cursor-pointer flex-col items-start justify-between gap-2 border-b border-[#21211E]/12 px-5 py-4 text-left transition-colors focus-visible:z-10 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-[-1px] focus-visible:outline-[#3D423A] sm:border-r lg:border-b-0 ${
                      index === TREATMENTS.length - 1 ? 'sm:border-r-0 lg:border-r-0' : ''
                    } ${index === 1 ? 'sm:border-r-0 lg:border-r' : ''} ${
                      index === 3 ? 'border-b-0' : ''
                    } ${
                      isActive
                        ? 'bg-[#3D423A] text-[#F4F1EC]'
                        : 'bg-[#F4F1EC] text-[#21211E] hover:bg-[#E9E3D8]'
                    }`}
                  >
                    <span
                      className={`font-mono text-[10px] tracking-[0.18em] uppercase ${
                        isActive ? 'text-[#B9A891]' : 'text-[#6B655B]'
                      }`}
                    >
                      0{index + 1} · {treatment.code}
                    </span>
                    <span
                      className="text-[19px] leading-snug font-normal sm:text-[20px]"
                      style={{ fontFamily: 'var(--font-instrument), Georgia, serif' }}
                    >
                      {treatment.name}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Dynamic summary strip */}
            <div className="border-x border-b border-[#21211E]/15 bg-[#F9F7F3] px-5 py-6 sm:px-8 sm:py-8">
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
                <div className="min-w-0 lg:col-span-5">
                  <p className="font-mono text-[10px] tracking-[0.18em] text-[#84725B] uppercase">
                    Resumen del recorrido
                  </p>
                  <p className="mt-2.5 text-[15px] leading-[1.68] text-[#3B3831]">
                    {activeTreatment.lead}
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-5 border-t border-[#21211E]/10 pt-5 sm:grid-cols-3 sm:gap-6 lg:col-span-7 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
                  <div>
                    <p className="font-mono text-[10px] tracking-[0.16em] text-[#6B655B] uppercase">
                      Duración total
                    </p>
                    <p
                      className="mt-1.5 text-[24px] leading-none text-[#21211E]"
                      style={{ fontFamily: 'var(--font-instrument), Georgia, serif' }}
                    >
                      {activeTreatment.duration}
                    </p>
                  </div>

                  <div>
                    <p className="font-mono text-[10px] tracking-[0.16em] text-[#6B655B] uppercase">
                      Sesiones
                    </p>
                    <p
                      className="mt-1.5 text-[24px] leading-none text-[#21211E]"
                      style={{ fontFamily: 'var(--font-instrument), Georgia, serif' }}
                    >
                      {activeTreatment.sessionsLabel}
                    </p>
                  </div>

                  <div>
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="font-mono text-[10px] tracking-[0.16em] text-[#6B655B] uppercase">
                        Confort
                      </p>
                      <span className="font-mono text-[11px] text-[#3D423A]">
                        {activeTreatment.comfortScore}
                      </span>
                    </div>
                    <div className="mt-2.5 h-[3px] w-full bg-[#21211E]/10">
                      <div
                        className="h-full bg-[#3D423A] transition-all duration-300"
                        style={{ width: `${activeTreatment.comfortPercent}%` }}
                      />
                    </div>
                    <p className="mt-2 text-[12px] text-[#555148]">
                      {activeTreatment.comfortSummary}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Step-by-step responsive timeline */}
            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {activeTreatment.steps.map((step, index) => {
                const isSelected = index === activeStepIndex;
                return (
                  <button
                    key={step.code}
                    type="button"
                    onClick={() => setActiveStepIndex(index)}
                    aria-pressed={isSelected}
                    className={`flex h-full min-w-0 cursor-pointer flex-col justify-between border p-5 text-left transition-colors focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-[#3D423A] sm:p-6 ${
                      isSelected
                        ? 'border-[#3D423A] bg-[#F4F1EC]'
                        : 'border-[#21211E]/12 bg-[#F4F1EC]/55 hover:border-[#B9A891] hover:bg-[#F4F1EC]'
                    }`}
                  >
                    <div>
                      {/* Hairline step progress node */}
                      <div className="flex items-center gap-3">
                        <span
                          className={`inline-block h-2 w-2 shrink-0 transition-colors ${
                            isSelected ? 'bg-[#3D423A]' : 'bg-[#B9A891]'
                          }`}
                        />
                        <div className="h-px flex-1 bg-[#21211E]/12" />
                        <span className="font-mono text-[10px] tracking-[0.14em] text-[#5C5850] uppercase">
                          {step.duration}
                        </span>
                      </div>

                      <p className="mt-5 font-mono text-[10px] tracking-[0.18em] text-[#84725B] uppercase">
                        {step.code}
                      </p>

                      <h3
                        className="mt-1.5 text-[23px] leading-[1.15] font-normal text-[#21211E]"
                        style={{ fontFamily: 'var(--font-instrument), Georgia, serif' }}
                      >
                        {step.title}
                      </h3>

                      <p className="mt-3 text-[13.5px] leading-[1.68] text-[#555148]">
                        {step.experience}
                      </p>
                    </div>

                    <div className="mt-6 border-t border-[#21211E]/10 pt-3.5">
                      <p className="font-mono text-[10px] tracking-[0.14em] text-[#6B655B] uppercase">
                        Sensación
                      </p>
                      <p className="mt-1 text-[12.5px] text-[#3D423A]">{step.sensation}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Active stage detail note & CTA bridge */}
            <div className="mt-6 flex flex-col items-start justify-between gap-5 border-t border-[#21211E]/14 pt-6 sm:flex-row sm:items-center">
              <div className="min-w-0">
                <p className="font-mono text-[10px] tracking-[0.18em] text-[#6B655B] uppercase">
                  Detalle de {activeStep.code} · {activeStep.title}
                </p>
                <p className="mt-1.5 text-[14px] text-[#3B3831]">{activeStep.preparation}</p>
              </div>
              <button
                type="button"
                onClick={handleSelectTreatmentAndBook}
                className="inline-flex shrink-0 cursor-pointer items-center gap-2 border border-[#3D423A] bg-transparent px-5 py-3 text-[11px] font-medium tracking-[0.16em] text-[#3D423A] uppercase transition-colors hover:bg-[#3D423A] hover:text-[#F4F1EC]"
              >
                <span>Elegir este tratamiento</span>
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
              </button>
            </div>
          </div>
        </section>

        {/* 4. INTERACTIVE PATIENT COMFORT PREFERENCES SELECTOR */}
        <section
          id="confort"
          className="scroll-mt-20 border-b border-[#21211E]/10 bg-[#F4F1EC] py-20 sm:py-24 lg:py-28"
        >
          <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
            <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-14">
              {/* Left selector column */}
              <div className="min-w-0 lg:col-span-7">
                <p className="font-mono text-[10px] tracking-[0.2em] text-[#5C5850] uppercase sm:text-[11px]">
                  02 — Cuidado sensorial y calma
                </p>
                <h2
                  className="mt-3 text-[clamp(2rem,4vw,3.25rem)] leading-[1.08] font-normal tracking-[-0.015em] text-[#21211E]"
                  style={{ fontFamily: 'var(--font-instrument), Georgia, serif' }}
                >
                  Prepara el <em className="italic text-[#3D423A]">ambiente</em> de tu visita
                </h2>
                <p className="mt-4 max-w-[54ch] text-[15px] leading-[1.7] text-[#555148]">
                  Si el dentista te genera nervios o simplemente valoras el silencio y un ritmo
                  pausado, selecciona tus preferencias. Se adjuntan de forma automática a tu
                  solicitud de diagnóstico.
                </p>

                {/* Quick quiet presets */}
                <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-[#21211E]/10 pb-4 text-[11px]">
                  <span className="font-mono tracking-[0.16em] text-[#6B655B] uppercase">
                    Atajos:
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedComfortIds(['explicacion', 'senal-pausa'])}
                    className="cursor-pointer border-b border-transparent text-[#3D423A] transition-colors hover:border-[#3D423A]"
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
                    className="cursor-pointer border-b border-transparent text-[#3D423A] transition-colors hover:border-[#3D423A]"
                  >
                    Calma reforzada
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedComfortIds([])}
                    className="cursor-pointer border-b border-transparent text-[#6B655B] transition-colors hover:border-[#21211E] hover:text-[#21211E]"
                  >
                    Limpiar
                  </button>
                </div>

                {/* 6 Toggle Cards */}
                <div className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  {COMFORT_PREFERENCES.map((pref) => {
                    const isSelected = selectedComfortIds.includes(pref.id);
                    return (
                      <button
                        key={pref.id}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => handleToggleComfort(pref.id)}
                        className={`flex min-w-0 cursor-pointer flex-col justify-between border p-5 text-left transition-colors focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-[#3D423A] ${
                          isSelected
                            ? 'border-[#3D423A] bg-[#EAE4D9]'
                            : 'border-[#21211E]/12 bg-[#F9F7F3] hover:border-[#B9A891]'
                        }`}
                      >
                        <div className="flex w-full items-start justify-between gap-3">
                          <ComfortIcon
                            name={pref.icon}
                            className={`mt-0.5 h-[18px] w-[18px] shrink-0 ${
                              isSelected ? 'text-[#3D423A]' : 'text-[#84725B]'
                            }`}
                          />
                          <span
                            className={`inline-flex h-5 w-5 shrink-0 items-center justify-center border transition-colors ${
                              isSelected
                                ? 'border-[#3D423A] bg-[#3D423A] text-[#F4F1EC]'
                                : 'border-[#21211E]/20 bg-transparent text-transparent'
                            }`}
                            aria-hidden="true"
                          >
                            <Check className="h-3 w-3" strokeWidth={2} />
                          </span>
                        </div>

                        <div className="mt-5">
                          <p className="text-[14.5px] font-medium leading-snug text-[#21211E]">
                            {pref.label}
                          </p>
                          <p className="mt-1.5 text-[13px] leading-[1.6] text-[#555148]">
                            {pref.description}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Right live ash-olive summary card */}
              <aside
                aria-label="Resumen de preferencias de confort"
                className="min-w-0 border border-[#3D423A] bg-[#3D423A] p-6 text-[#F4F1EC] sm:p-8 lg:sticky lg:top-24 lg:col-span-5"
              >
                <div className="flex items-center justify-between gap-3 border-b border-[#F4F1EC]/16 pb-4">
                  <span className="font-mono text-[10px] tracking-[0.18em] text-[#B9A891] uppercase">
                    Preferencias activas
                  </span>
                  <span className="font-mono text-[11px] tracking-[0.14em] text-[#F4F1EC]/85">
                    0{selectedPreferences.length} / 0{COMFORT_PREFERENCES.length}
                  </span>
                </div>

                <h3
                  className="mt-6 text-[28px] leading-[1.12] font-normal text-[#F4F1EC] sm:text-[31px]"
                  style={{ fontFamily: 'var(--font-instrument), Georgia, serif' }}
                >
                  Tu espacio listo antes de llegar
                </h3>

                <p className="mt-3 text-[13.5px] leading-[1.65] text-[#F4F1EC]/80">
                  Nuestro equipo clínico revisará estas indicaciones antes de recibirte en sala para
                  cuidar tu ritmo desde el primer minuto.
                </p>

                <div className="mt-6 border-t border-[#F4F1EC]/16 pt-5">
                  {selectedPreferences.length > 0 ? (
                    <ul className="divide-y divide-[#F4F1EC]/12">
                      {selectedPreferences.map((pref) => (
                        <li
                          key={pref.id}
                          className="flex items-center justify-between gap-3 py-2.5 text-[13.5px]"
                        >
                          <span className="flex min-w-0 items-center gap-2.5">
                            <span
                              className="inline-block h-1.5 w-1.5 shrink-0 bg-[#B9A891]"
                              aria-hidden="true"
                            />
                            <span className="truncate text-[#F4F1EC]">{pref.label}</span>
                          </span>
                          <button
                            type="button"
                            onClick={() => handleToggleComfort(pref.id)}
                            aria-label={`Quitar ${pref.label}`}
                            className="shrink-0 cursor-pointer p-1 text-[#F4F1EC]/65 transition-colors hover:text-[#F4F1EC]"
                          >
                            <X className="h-3.5 w-3.5" strokeWidth={1.6} />
                          </button>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="py-3 text-[13.5px] leading-[1.65] text-[#F4F1EC]/75">
                      Sin ajustes adicionales seleccionados. Te recibiremos con nuestro ambiente
                      estándar: luz cálida, silencio acústico y atención puntual.
                    </p>
                  )}
                </div>

                <div className="mt-6 border-t border-[#F4F1EC]/16 pt-5">
                  <p className="font-mono text-[10px] tracking-[0.16em] text-[#B9A891] uppercase">
                    Tratamiento vinculado
                  </p>
                  <p
                    className="mt-1 text-[20px] text-[#F4F1EC]"
                    style={{ fontFamily: 'var(--font-instrument), Georgia, serif' }}
                  >
                    {activeTreatment.name}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleJumpToSection('diagnostico')}
                  className="mt-7 flex w-full cursor-pointer items-center justify-center gap-2 border border-[#B9A891] bg-[#F4F1EC] px-5 py-3.5 text-[11px] font-medium tracking-[0.18em] text-[#21211E] uppercase transition-colors hover:bg-[#E7E0D5]"
                >
                  <span>Adjuntar a mi diagnóstico 3D</span>
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                </button>
              </aside>
            </div>
          </div>
        </section>

        {/* 5. INTERACTIVE 3D CONSULTATION BOOKING FORM */}
        <section
          id="diagnostico"
          className="scroll-mt-20 bg-[#EDE8DF] py-20 sm:py-24 lg:py-28"
        >
          <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
            <div className="max-w-[60ch]">
              <p className="font-mono text-[10px] tracking-[0.2em] text-[#5C5850] uppercase sm:text-[11px]">
                03 — Reserva de diagnóstico 3D
              </p>
              <h2
                className="mt-3 text-[clamp(2rem,4vw,3.25rem)] leading-[1.08] font-normal tracking-[-0.015em] text-[#21211E]"
                style={{ fontFamily: 'var(--font-instrument), Georgia, serif' }}
              >
                Tu primera conversación, <em className="italic text-[#3D423A]">sin prisa</em>
              </h2>
              <p className="mt-4 text-[15px] leading-[1.7] text-[#555148]">
                Incluye escucha de tus objetivos, escaneo digital 3D y una hoja de ruta clara para
                evaluar con calma desde casa.
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12">
              {/* Left live dossier preview */}
              <div className="min-w-0 border border-[#21211E]/14 bg-[#F4F1EC] p-6 sm:p-8 lg:col-span-5">
                <p className="border-b border-[#21211E]/12 pb-3 font-mono text-[10px] tracking-[0.18em] text-[#84725B] uppercase">
                  Ficha preliminar de cita
                </p>

                <dl className="mt-5 space-y-5">
                  <div className="border-b border-[#21211E]/10 pb-4">
                    <dt className="font-mono text-[10px] tracking-[0.16em] text-[#6B655B] uppercase">
                      Sede elegida
                    </dt>
                    <dd
                      className="mt-1 text-[22px] text-[#21211E]"
                      style={{ fontFamily: 'var(--font-instrument), Georgia, serif' }}
                    >
                      {activeClinicInfo.id}
                    </dd>
                    <p className="mt-1 text-[12.5px] text-[#555148]">{activeClinicInfo.zone}</p>
                    <p className="mt-0.5 text-[12px] text-[#6B655B]">{activeClinicInfo.hoursWeek}</p>
                  </div>

                  <div className="border-b border-[#21211E]/10 pb-4">
                    <dt className="font-mono text-[10px] tracking-[0.16em] text-[#6B655B] uppercase">
                      Tratamiento
                    </dt>
                    <dd
                      className="mt-1 text-[22px] text-[#21211E]"
                      style={{ fontFamily: 'var(--font-instrument), Georgia, serif' }}
                    >
                      {activeTreatment.name}
                    </dd>
                    <p className="mt-1 font-mono text-[11px] text-[#5C5850]">
                      {activeTreatment.duration} · {activeTreatment.sessionsLabel}
                    </p>
                  </div>

                  <div className="border-b border-[#21211E]/10 pb-4">
                    <dt className="font-mono text-[10px] tracking-[0.16em] text-[#6B655B] uppercase">
                      Turno preferido
                    </dt>
                    <dd className="mt-1 flex flex-wrap items-baseline justify-between gap-2 text-[14px] text-[#21211E]">
                      <span className="font-medium">{activeShiftOption.id}</span>
                      <span className="font-mono text-[12px] text-[#5C5850]">
                        {activeShiftOption.range}
                      </span>
                    </dd>
                  </div>

                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <dt className="font-mono text-[10px] tracking-[0.16em] text-[#6B655B] uppercase">
                        Preferencias de confort
                      </dt>
                      <button
                        type="button"
                        onClick={() => handleJumpToSection('confort')}
                        className="cursor-pointer border-b border-[#B9A891] text-[11px] text-[#3D423A] hover:border-[#3D423A]"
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
                              className="border border-[#B9A891]/70 bg-[#EAE4D9] px-2.5 py-1 text-[11.5px] text-[#21211E]"
                            >
                              {pref.shortTag}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <p className="text-[13px] text-[#5C5850]">
                          Ambiente estándar sereno (sin ajustes adicionales).
                        </p>
                      )}
                    </dd>
                  </div>
                </dl>
              </div>

              {/* Right interactive form OR calm welcome folio */}
              <div className="min-w-0 lg:col-span-7">
                {submission && submittedTreatment && submittedClinicInfo && submittedShiftOption ? (
                  <div
                    role="status"
                    aria-live="polite"
                    className="border border-[#3D423A]/45 bg-[#F9F7F3] p-6 sm:p-10"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#B9A891]/60 pb-4">
                      <span className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.18em] text-[#3D423A] uppercase">
                        <Check className="h-3.5 w-3.5" strokeWidth={1.8} />
                        Folio de bienvenida confirmado
                      </span>
                      <span className="font-mono text-[11px] tracking-[0.14em] text-[#5C5850]">
                        {submission.folio}
                      </span>
                    </div>

                    <h3
                      className="mt-7 text-[clamp(1.9rem,3.6vw,2.75rem)] leading-[1.1] font-normal text-[#21211E]"
                      style={{ fontFamily: 'var(--font-instrument), Georgia, serif' }}
                    >
                      Te esperamos con calma,{' '}
                      <em className="italic text-[#3D423A]">{submittedFirstName}</em>
                    </h3>

                    <p className="mt-4 max-w-[54ch] text-[14.5px] leading-[1.7] text-[#555148]">
                      Hemos guardado tu solicitud de diagnóstico 3D para nuestra sede de{' '}
                      <span className="font-medium text-[#21211E]">{submittedClinicInfo.id}</span>.
                      En una clínica real, nuestro equipo te escribiría al{' '}
                      <span className="font-mono text-[13px] text-[#21211E]">
                        {submission.phone}
                      </span>{' '}
                      para confirmar la hora exacta.
                    </p>

                    <div className="mt-8 grid grid-cols-1 gap-x-8 gap-y-5 border-y border-[#21211E]/12 py-6 sm:grid-cols-2">
                      <div>
                        <p className="font-mono text-[10px] tracking-[0.16em] text-[#6B655B] uppercase">
                          Paciente
                        </p>
                        <p className="mt-1 text-[14.5px] text-[#21211E]">{submission.fullName}</p>
                      </div>
                      <div>
                        <p className="font-mono text-[10px] tracking-[0.16em] text-[#6B655B] uppercase">
                          Sede y turno
                        </p>
                        <p className="mt-1 text-[14.5px] text-[#21211E]">
                          {submittedClinicInfo.id} · {submittedShiftOption.id} (
                          {submittedShiftOption.range})
                        </p>
                      </div>
                      <div className="sm:col-span-2">
                        <p className="font-mono text-[10px] tracking-[0.16em] text-[#6B655B] uppercase">
                          Tratamiento seleccionado
                        </p>
                        <p
                          className="mt-1 text-[22px] text-[#21211E]"
                          style={{ fontFamily: 'var(--font-instrument), Georgia, serif' }}
                        >
                          {submittedTreatment.name}
                        </p>
                        <p className="mt-0.5 font-mono text-[11px] text-[#5C5850]">
                          Duración orientativa: {submittedTreatment.duration} ·{' '}
                          {submittedTreatment.sessionsLabel}
                        </p>
                      </div>
                    </div>

                    {/* Saved comfort preferences inside folio */}
                    <div className="mt-6">
                      <p className="font-mono text-[10px] tracking-[0.18em] text-[#84725B] uppercase">
                        Preferencias de confort guardadas ({submittedPreferences.length})
                      </p>
                      {submittedPreferences.length > 0 ? (
                        <ul className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                          {submittedPreferences.map((pref) => (
                            <li
                              key={pref.id}
                              className="flex items-center gap-2.5 border border-[#B9A891]/55 bg-[#F4F1EC] px-3.5 py-2.5 text-[13px] text-[#21211E]"
                            >
                              <Check
                                className="h-3.5 w-3.5 shrink-0 text-[#3D423A]"
                                strokeWidth={1.8}
                              />
                              <span className="min-w-0">{pref.label}</span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="mt-2 text-[13.5px] text-[#555148]">
                          Ambiente estándar de Dentive: iluminación cálida, silencio acústico y
                          atención puntual sin sala de espera concurrida.
                        </p>
                      )}
                    </div>

                    <div className="mt-8 flex flex-wrap items-center gap-4">
                      <button
                        type="button"
                        onClick={() => setSubmission(null)}
                        className="inline-flex cursor-pointer items-center gap-2 border border-[#3D423A] px-5 py-3 text-[11px] font-medium tracking-[0.16em] text-[#3D423A] uppercase transition-colors hover:bg-[#3D423A] hover:text-[#F4F1EC]"
                      >
                        <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
                        <span>Modificar solicitud</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleJumpToSection('tratamientos')}
                        className="cursor-pointer border-b border-[#B9A891] pb-1 text-[11.5px] tracking-[0.14em] text-[#21211E] uppercase hover:border-[#3D423A]"
                      >
                        Ver otro tratamiento
                      </button>
                    </div>
                  </div>
                ) : (
                  <form
                    onSubmit={handleBookingSubmit}
                    noValidate
                    className="border border-[#21211E]/14 bg-[#F9F7F3] p-6 sm:p-8"
                  >
                    {/* 1. Clinic choice */}
                    <fieldset>
                      <legend className="font-mono text-[10px] tracking-[0.18em] text-[#5C5850] uppercase">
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
                              className={`flex cursor-pointer flex-col items-start border px-4 py-3.5 text-left transition-colors focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-[#3D423A] ${
                                isSelected
                                  ? 'border-[#3D423A] bg-[#3D423A] text-[#F4F1EC]'
                                  : 'border-[#21211E]/14 bg-[#F4F1EC] text-[#21211E] hover:border-[#B9A891]'
                              }`}
                            >
                              <span
                                className="text-[20px] leading-none"
                                style={{ fontFamily: 'var(--font-instrument), Georgia, serif' }}
                              >
                                {item.id}
                              </span>
                              <span
                                className={`mt-1.5 text-[11px] ${
                                  isSelected ? 'text-[#F4F1EC]/78' : 'text-[#5C5850]'
                                }`}
                              >
                                {item.id === 'Miraflores' ? 'Dos de Mayo' : 'Camino Real'}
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
                        className="block font-mono text-[10px] tracking-[0.18em] text-[#5C5850] uppercase"
                      >
                        02 · Tratamiento de interés
                      </label>
                      <select
                        id="dentive-treatment"
                        value={activeTreatmentId}
                        onChange={(e) => handleSelectTreatment(e.target.value as TreatmentId)}
                        className="mt-2.5 min-h-[48px] w-full border border-[#21211E]/18 bg-[#F4F1EC] px-4 text-[14.5px] text-[#21211E] focus:border-[#3D423A] focus:outline-none"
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
                      <legend className="font-mono text-[10px] tracking-[0.18em] text-[#5C5850] uppercase">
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
                              className={`cursor-pointer border px-3.5 py-3 text-left transition-colors focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-[#3D423A] ${
                                isSelected
                                  ? 'border-[#3D423A] bg-[#EAE4D9] text-[#21211E]'
                                  : 'border-[#21211E]/14 bg-[#F4F1EC] text-[#21211E] hover:border-[#B9A891]'
                              }`}
                            >
                              <p className="text-[13.5px] font-medium">{option.id}</p>
                              <p className="mt-0.5 font-mono text-[10.5px] text-[#5C5850]">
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
                          className="block font-mono text-[10px] tracking-[0.18em] text-[#5C5850] uppercase"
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
                          className="mt-2.5 min-h-[48px] w-full border border-[#21211E]/18 bg-[#F4F1EC] px-4 text-[14.5px] text-[#21211E] placeholder:text-[#868075] focus:border-[#3D423A] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="dentive-phone"
                          className="block font-mono text-[10px] tracking-[0.18em] text-[#5C5850] uppercase"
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
                          className="mt-2.5 min-h-[48px] w-full border border-[#21211E]/18 bg-[#F4F1EC] px-4 text-[14.5px] text-[#21211E] placeholder:text-[#868075] focus:border-[#3D423A] focus:outline-none"
                        />
                      </div>
                    </div>

                    {formError && (
                      <p
                        role="alert"
                        className="mt-5 border-l-2 border-[#8A5A3C] bg-[#EFE6DC] px-4 py-2.5 text-[13px] text-[#4E311E]"
                      >
                        {formError}
                      </p>
                    )}

                    <div className="mt-7 border-t border-[#21211E]/10 pt-5">
                      <p className="text-[12.5px] text-[#555148]">
                        {selectedPreferences.length > 0
                          ? `Se adjuntará${selectedPreferences.length === 1 ? '' : 'n'} automáticamente ${selectedPreferences.length} preferencia${selectedPreferences.length === 1 ? '' : 's'} de confort a tu folio de bienvenida.`
                          : 'Puedes añadir preferencias de confort arriba antes o después de revisar tu solicitud.'}
                      </p>

                      <button
                        type="submit"
                        className="mt-5 flex min-h-[50px] w-full cursor-pointer items-center justify-center gap-2.5 bg-[#3D423A] px-6 py-3.5 text-[11px] font-medium tracking-[0.18em] text-[#F4F1EC] uppercase transition-colors hover:bg-[#2F332C] focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-[#3D423A]"
                      >
                        <span>Confirmar solicitud de diagnóstico 3D</span>
                        <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                      </button>

                      <p className="mt-3 text-center font-mono text-[10px] tracking-[0.1em] text-[#6B655B]">
                        Demostración interactiva · Ningún dato se envía fuera de esta página
                      </p>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* 6. QUIET-LUXURY MINERAL FOOTER */}
      <footer id="sedes" className="scroll-mt-20 bg-[#21211E] pb-24 pt-16 text-[#F4F1EC] sm:pt-20">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 gap-8 pb-12 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-6">
              <p
                className="text-[36px] leading-none tracking-[0.2em] text-[#F4F1EC] uppercase sm:text-[44px]"
                style={{ fontFamily: 'var(--font-instrument), Georgia, serif' }}
              >
                Dentive
              </p>
              <p className="mt-3 max-w-[40ch] text-[14px] leading-[1.7] text-[#F4F1EC]/72">
                Odontología estética, ortodoncia invisible y cuidado calmado en espacios pensados
                para bajar el ritmo.
              </p>
            </div>
            <div className="lg:col-span-6 lg:justify-self-end">
              <button
                type="button"
                onClick={() => handleJumpToSection('diagnostico')}
                className="inline-flex cursor-pointer items-center gap-2 border border-[#B9A891]/60 px-6 py-3 text-[11px] font-medium tracking-[0.18em] text-[#F4F1EC] uppercase transition-colors hover:bg-[#3D423A]"
              >
                <span>Solicitar diagnóstico 3D</span>
                <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-10 border-t border-[#F4F1EC]/14 pt-10 sm:grid-cols-3">
            {CLINICS.map((item) => (
              <div key={item.id} className="min-w-0">
                <p className="flex items-center gap-2 font-mono text-[10px] tracking-[0.18em] text-[#B9A891] uppercase">
                  <MapPin className="h-3 w-3 shrink-0" strokeWidth={1.5} />
                  <span>Sede {item.id}</span>
                </p>
                <p className="mt-3 text-[14px] text-[#F4F1EC]">{item.zone}</p>
                <p className="mt-1.5 text-[12.5px] text-[#F4F1EC]/68">{item.hoursWeek}</p>
                <p className="text-[12.5px] text-[#F4F1EC]/68">{item.hoursSat}</p>
                <p className="mt-2 text-[12px] text-[#F4F1EC]/58">{item.note}</p>
              </div>
            ))}

            <div className="min-w-0">
              <p className="font-mono text-[10px] tracking-[0.18em] text-[#B9A891] uppercase">
                Recorrido editorial
              </p>
              <ul className="mt-3 space-y-2.5 text-[13.5px] text-[#F4F1EC]/78">
                <li>
                  <button
                    type="button"
                    onClick={() => handleJumpToSection('tratamientos')}
                    className="cursor-pointer transition-colors hover:text-[#F4F1EC]"
                  >
                    Tratamientos y recorrido 3D
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleJumpToSection('confort')}
                    className="cursor-pointer transition-colors hover:text-[#F4F1EC]"
                  >
                    Preferencias de confort
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleJumpToSection('diagnostico')}
                    className="cursor-pointer transition-colors hover:text-[#F4F1EC]"
                  >
                    Diagnóstico 3D en calma
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-14 flex flex-col gap-3 border-t border-[#F4F1EC]/14 pt-6 text-[11.5px] text-[#F4F1EC]/62 sm:flex-row sm:items-center sm:justify-between">
            <span>Dentive Dental Boutique · Miraflores &amp; San Isidro, Lima</span>
            <span className="font-mono text-[10.5px] tracking-[0.06em] text-[#B9A891]">
              Concepto de rediseño funcional — Caso de estudio de portafolio
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default DentiveDentalSite;
