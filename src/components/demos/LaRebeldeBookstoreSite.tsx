'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  BookmarkCheck,
  Check,
  Menu,
  Minus,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';

type BookCategory = 'Poesía' | 'Narrativa' | 'Ensayo' | 'Editorial Indie';
type CatalogFilter = 'Todos' | BookCategory;
type PressKind = 'Editorial' | 'Gráfica';
type PressFilter = 'Todos' | PressKind;
type ReadingMood =
  | 'Nostalgia limeña'
  | 'Lucidez crítica'
  | 'Asombro poético'
  | 'Ritmo nocturno';
type ReadingLength = 'Breve <150 págs' | 'Media' | 'Larga';
type ReadingFormat = 'Lectura lenta' | 'Para regalar';
type SectionId =
  | 'inicio'
  | 'catalogo'
  | 'recomendador'
  | 'sellos'
  | 'agenda'
  | 'visita';

interface BookEntry {
  id: string;
  folio: string;
  isbn: string;
  title: string;
  author: string;
  category: BookCategory;
  secondaryLabel: string;
  publisher: string;
  editionYear: string;
  pages: number;
  lengthTier: ReadingLength;
  price: number;
  stockNote: string;
  note: string;
  moods: ReadingMood[];
  formats: ReadingFormat[];
  coverBg: '#FFFFFF' | '#F3F1EC' | '#EAE6DD' | '#161616';
  coverInk: '#121212' | '#F8F8F6';
  coverMuted: '#555552' | '#DCDCD8';
  coverRule: string;
  coverStyle: 'ruled' | 'band' | 'archival' | 'framed';
  featuredBadge?: string;
}

interface CulturalEvent {
  id: string;
  code: string;
  dayShort: string;
  monthShort: string;
  weekday: string;
  time: string;
  kind:
    | 'Viernes de poesía'
    | 'Presentación editorial'
    | 'Club de ensayo'
    | 'Inauguración de grabado';
  title: string;
  host: string;
  room: string;
  description: string;
  capacity: number;
  baseBooked: number;
}

interface IndependentPress {
  id: string;
  code: string;
  name: string;
  city: string;
  country: string;
  kind: PressKind;
  formatLabel: string;
  focus: string;
  titlesInStock: number;
}

interface GalleryFormat {
  code: string;
  technique: string;
  title: string;
  editionNote: string;
  priceRange: string;
  description: string;
}

interface FaqItem {
  id: string;
  index: string;
  question: string;
  answer: string;
}

interface NavItem {
  id: Exclude<SectionId, 'inicio'>;
  href: string;
  index: string;
  label: string;
}

const EASE_SWISS = [0.22, 1, 0.36, 1] as const;

const NAV_ITEMS: NavItem[] = [
  { id: 'catalogo', href: '#catalogo', index: '01', label: 'Catálogo' },
  {
    id: 'recomendador',
    href: '#recomendador',
    index: '02',
    label: 'Recomendador',
  },
  { id: 'sellos', href: '#sellos', index: '03', label: 'Sellos' },
  { id: 'agenda', href: '#agenda', index: '04', label: 'Agenda' },
  { id: 'visita', href: '#visita', index: '05', label: 'Visita' },
];

const CATALOG_FILTERS: CatalogFilter[] = [
  'Todos',
  'Poesía',
  'Narrativa',
  'Ensayo',
  'Editorial Indie',
];

const MOOD_OPTIONS: { value: ReadingMood; hint: string }[] = [
  { value: 'Nostalgia limeña', hint: 'Garúa, casas viejas y memoria' },
  { value: 'Lucidez crítica', hint: 'Preguntas filosas sin consuelo fácil' },
  { value: 'Asombro poético', hint: 'Lenguaje que se quiebra y alumbra' },
  { value: 'Ritmo nocturno', hint: 'Lectura de lámpara y taza tibia' },
];

const LENGTH_OPTIONS: { value: ReadingLength; hint: string }[] = [
  { value: 'Breve <150 págs', hint: 'Para una tarde de domingo' },
  { value: 'Media', hint: '150 a 280 páginas' },
  { value: 'Larga', hint: 'Más de 280 páginas' },
];

const FORMAT_OPTIONS: { value: ReadingFormat; hint: string }[] = [
  { value: 'Lectura lenta', hint: 'Subrayar con lápiz al margen' },
  { value: 'Para regalar', hint: 'Edición cuidada con faja' },
];

const BOOKS: BookEntry[] = [
  {
    id: 'la-casa-de-carton',
    folio: '01',
    isbn: 'LR-978-001',
    title: 'La casa de cartón',
    author: 'Martín Adán',
    category: 'Narrativa',
    secondaryLabel: 'Narrativa · Barranco',
    publisher: 'Ed. Archivo del Sur',
    editionYear: '1928 · reed. archivo',
    pages: 124,
    lengthTier: 'Breve <150 págs',
    price: 58,
    stockNote: '4 ejemplares en mesa',
    note: 'Barranco escrito con lucidez juvenil, tranvías y aire salino. El libro que siempre vuelve a la mesa de la entrada.',
    moods: ['Nostalgia limeña', 'Asombro poético'],
    formats: ['Lectura lenta', 'Para regalar'],
    coverBg: '#FFFFFF',
    coverInk: '#121212',
    coverMuted: '#555552',
    coverRule: '#DCDCD8',
    coverStyle: 'framed',
    featuredBadge: 'Clásico del barrio',
  },
  {
    id: 'canto-villano',
    folio: '02',
    isbn: 'LR-978-002',
    title: 'Canto villano',
    author: 'Blanca Varela',
    category: 'Poesía',
    secondaryLabel: 'Poesía peruana',
    publisher: 'Ed. Río Hablador',
    editionYear: 'Edición anotada',
    pages: 140,
    lengthTier: 'Breve <150 págs',
    price: 68,
    stockNote: '3 ejemplares en sala',
    note: 'Ninguna palabra sobra. Varela escribe sin ornamentos y deja al descubierto el hueso exacto de las cosas.',
    moods: ['Lucidez crítica', 'Asombro poético'],
    formats: ['Lectura lenta', 'Para regalar'],
    coverBg: '#161616',
    coverInk: '#F8F8F6',
    coverMuted: '#DCDCD8',
    coverRule: '#383836',
    coverStyle: 'ruled',
    featuredBadge: 'Recomendación de la casa',
  },
  {
    id: 'trilce',
    folio: '03',
    isbn: 'LR-978-003',
    title: 'Trilce',
    author: 'César Vallejo',
    category: 'Poesía',
    secondaryLabel: 'Poesía · Vanguardia',
    publisher: 'Ed. Taller de Letras',
    editionYear: '1922 · ed. facsímil',
    pages: 112,
    lengthTier: 'Breve <150 págs',
    price: 62,
    stockNote: '5 ejemplares en estante',
    note: 'Para leer en voz baja y equivocarse con el ritmo. Esta edición respeta la respiración tipográfica original.',
    moods: ['Asombro poético', 'Ritmo nocturno'],
    formats: ['Lectura lenta', 'Para regalar'],
    coverBg: '#F3F1EC',
    coverInk: '#121212',
    coverMuted: '#555552',
    coverRule: '#D2CFC6',
    coverStyle: 'band',
  },
  {
    id: 'en-la-mitad-del-camino',
    folio: '04',
    isbn: 'LR-978-004',
    title: 'En la mitad del camino recorrido',
    author: 'María Emilia Cornejo',
    category: 'Editorial Indie',
    secondaryLabel: 'Poesía · Rescate indie',
    publisher: 'Cuadernos del Puente',
    editionYear: 'Ed. rescatada',
    pages: 96,
    lengthTier: 'Breve <150 págs',
    price: 54,
    stockNote: 'Últimos 2 ejemplares',
    note: 'Poemas directos, vulnerables y feroces. Lo recomendamos a quien busca poesía escrita sin pedir permiso.',
    moods: ['Nostalgia limeña', 'Ritmo nocturno'],
    formats: ['Para regalar', 'Lectura lenta'],
    coverBg: '#EAE6DD',
    coverInk: '#121212',
    coverMuted: '#555552',
    coverRule: '#CBC6BA',
    coverStyle: 'archival',
    featuredBadge: 'Tiraje corto',
  },
  {
    id: 'peregrinaciones-de-una-paria',
    folio: '05',
    isbn: 'LR-978-005',
    title: 'Peregrinaciones de una paria',
    author: 'Flora Tristán',
    category: 'Ensayo',
    secondaryLabel: 'Ensayo · Crónica',
    publisher: 'Ed. Archivo de Mujeres',
    editionYear: '1838 · íntegra',
    pages: 392,
    lengthTier: 'Larga',
    price: 95,
    stockNote: '3 ejemplares en fondo',
    note: 'Crónica de viaje y diagnóstico implacable del Perú decimonónico. Indispensable para nuestra mesa de ensayo.',
    moods: ['Lucidez crítica', 'Nostalgia limeña'],
    formats: ['Lectura lenta'],
    coverBg: '#161616',
    coverInk: '#F8F8F6',
    coverMuted: '#DCDCD8',
    coverRule: '#383836',
    coverStyle: 'ruled',
  },
  {
    id: 'aves-sin-nido',
    folio: '06',
    isbn: 'LR-978-006',
    title: 'Aves sin nido',
    author: 'Clorinda Matto de Turner',
    category: 'Narrativa',
    secondaryLabel: 'Narrativa · Clásico',
    publisher: 'Ed. Imprenta Andina',
    editionYear: '1889 · reed. crítica',
    pages: 264,
    lengthTier: 'Media',
    price: 72,
    stockNote: '4 ejemplares en estante',
    note: 'Una novela fundacional que se lee todavía con urgencia. Incluye prólogo sobre el periodismo literario de Matto.',
    moods: ['Lucidez crítica', 'Nostalgia limeña'],
    formats: ['Lectura lenta'],
    coverBg: '#FFFFFF',
    coverInk: '#121212',
    coverMuted: '#555552',
    coverRule: '#DCDCD8',
    coverStyle: 'framed',
  },
  {
    id: 'cuadernos-de-la-neblina',
    folio: '07',
    isbn: 'LR-978-007',
    title: 'Cuadernos de la neblina',
    author: 'Valeria Chumpitaz',
    category: 'Editorial Indie',
    secondaryLabel: 'Crónica · Risografía',
    publisher: 'Prensa Chicha & Papel',
    editionYear: 'Tiraje numerado',
    pages: 188,
    lengthTier: 'Media',
    price: 64,
    stockNote: '6 ejemplares numerados',
    note: 'Apuntes nocturnos entre Barranco y el Callao con grabados en dos tintas. Un hallazgo de catálogo independiente.',
    moods: ['Ritmo nocturno', 'Nostalgia limeña'],
    formats: ['Para regalar', 'Lectura lenta'],
    coverBg: '#F3F1EC',
    coverInk: '#121212',
    coverMuted: '#555552',
    coverRule: '#D2CFC6',
    coverStyle: 'band',
    featuredBadge: 'Novedad indie',
  },
  {
    id: 'el-margen-y-la-imprenta',
    folio: '08',
    isbn: 'LR-978-008',
    title: 'El margen y la imprenta',
    author: 'Lucía Salvatierra',
    category: 'Ensayo',
    secondaryLabel: 'Ensayo · Edición indie',
    publisher: 'Editorial La Costa',
    editionYear: 'Primera edición',
    pages: 216,
    lengthTier: 'Media',
    price: 76,
    stockNote: '4 ejemplares en mesa',
    note: 'Siete ensayos sobre editoriales dirigidas por mujeres en Latinoamérica y el oficio silencioso de editar a mano.',
    moods: ['Lucidez crítica', 'Ritmo nocturno'],
    formats: ['Para regalar', 'Lectura lenta'],
    coverBg: '#EAE6DD',
    coverInk: '#121212',
    coverMuted: '#555552',
    coverRule: '#CBC6BA',
    coverStyle: 'archival',
  },
];

const CULTURAL_EVENTS: CulturalEvent[] = [
  {
    id: 'viernes-poesia',
    code: 'ACT-01',
    dayShort: '08',
    monthShort: 'MAY',
    weekday: 'Viernes',
    time: '19:30',
    kind: 'Viernes de poesía',
    title: 'Voces del Pacífico: lectura a micrófono abierto',
    host: 'Conduce el taller de lectura de Barranco',
    room: 'Sala principal',
    description:
      'Trae un poema propio o uno que te acompañe desde hace años. Ronda breve de lecturas, infusión tibia y mesa abierta de cuadernos.',
    capacity: 24,
    baseBooked: 18,
  },
  {
    id: 'presentacion-editorial',
    code: 'ACT-02',
    dayShort: '16',
    monthShort: 'MAY',
    weekday: 'Sábado',
    time: '18:30',
    kind: 'Presentación editorial',
    title: 'El margen y la imprenta: oficio de sellos independientes',
    host: 'Conversa Lucía Salvatierra con editoras invitadas',
    room: 'Patio interior',
    description:
      'Diálogo sobre cómo se sostienen las imprentas pequeñas en Lima, Bogotá y Santiago lejos de los algoritmos de novedad.',
    capacity: 30,
    baseBooked: 21,
  },
  {
    id: 'club-ensayo',
    code: 'ACT-03',
    dayShort: '20',
    monthShort: 'MAY',
    weekday: 'Miércoles',
    time: '19:00',
    kind: 'Club de ensayo',
    title: 'Lectura comentada: Peregrinaciones de una paria',
    host: 'Coordina Gabriela Morales · Capítulos I al IV',
    room: 'Mesa larga',
    description:
      'Sesión de discusión cercana con fichas de lectura impresas en sala. No se requiere compra previa para participar.',
    capacity: 14,
    baseBooked: 11,
  },
  {
    id: 'inauguracion-grabado',
    code: 'ACT-04',
    dayShort: '28',
    monthShort: 'MAY',
    weekday: 'Jueves',
    time: '19:00',
    kind: 'Inauguración de grabado',
    title: 'Tinta sobre algodón: estampas nocturnas de Barranco',
    host: 'Exposición individual · Serie numerada de 12 obras',
    room: 'Galería del fondo',
    description:
      'Apertura de la sala gráfica con tirajes en linóleo y aguafuerte inspirados en balcones, bibliotecas y faroles del distrito.',
    capacity: 36,
    baseBooked: 26,
  },
];

const PRESS_FILTERS: PressFilter[] = ['Todos', 'Editorial', 'Gráfica'];

const INDEPENDENT_PRESSES: IndependentPress[] = [
  {
    id: 'cuadernos-del-puente',
    code: 'IND-01',
    name: 'Cuadernos del Puente',
    city: 'Barranco, Lima',
    country: 'Perú',
    kind: 'Editorial',
    formatLabel: 'Editorial · Poesía',
    focus:
      'Rescates de poesía peruana del siglo XX, plaquettes cosidas a mano en tiraje corto y fajas impresas en tipografía.',
    titlesInStock: 14,
  },
  {
    id: 'prensa-chicha-papel',
    code: 'IND-02',
    name: 'Prensa Chicha & Papel',
    city: 'Lima / Callao',
    country: 'Perú',
    kind: 'Gráfica',
    formatLabel: 'Risografía · Crónica',
    focus:
      'Crónica urbana, fanzines numerados y láminas en dos tintas sobre papel algodón sin blanquear.',
    titlesInStock: 11,
  },
  {
    id: 'caja-negra-editora',
    code: 'IND-03',
    name: 'Caja Negra Editora',
    city: 'Buenos Aires',
    country: 'Argentina',
    kind: 'Editorial',
    formatLabel: 'Ensayo · Cultura visual',
    focus:
      'Ensayo contemporáneo, teoría visual y memoria sonora en ediciones cuidadas de formato compacto.',
    titlesInStock: 18,
  },
  {
    id: 'la-diligencia-libros',
    code: 'IND-04',
    name: 'La Diligencia Libros',
    city: 'Bogotá',
    country: 'Colombia',
    kind: 'Editorial',
    formatLabel: 'Narrativa · Traducción',
    focus:
      'Ficción latinoamericana reciente, diarios de viaje y traducciones directas de autoras europeas.',
    titlesInStock: 9,
  },
  {
    id: 'alquimia-ediciones',
    code: 'IND-05',
    name: 'Alquimia Ediciones',
    city: 'Santiago',
    country: 'Chile',
    kind: 'Editorial',
    formatLabel: 'Poesía · Archivo',
    focus:
      'Poesía del Pacífico, epistolarios y crítica literaria en ediciones sobrias de bolsillo.',
    titlesInStock: 12,
  },
  {
    id: 'taller-grafica-sur',
    code: 'IND-06',
    name: 'Taller de Gráfica Sur',
    city: 'Ciudad de México',
    country: 'México',
    kind: 'Gráfica',
    formatLabel: 'Grabado · Libro objeto',
    focus:
      'Estampas en linóleo, aguafuerte y cuadernos ilustrados en tirajes firmados y numerados a lápiz.',
    titlesInStock: 8,
  },
];

const GALLERY_FORMATS: GalleryFormat[] = [
  {
    code: 'LAM-01',
    technique: 'Risografía',
    title: 'Láminas en dos tintas',
    editionNote: 'Tiraje de 40 copias',
    priceRange: 'S/ 45 – S/ 70',
    description:
      'Impresas sobre papel Bond crema de 170 g en talleres independientes de Lima y Barranco.',
  },
  {
    code: 'LAM-02',
    technique: 'Linóleo y aguafuerte',
    title: 'Estampas sobre algodón',
    editionNote: 'Serie numerada de 12 obras',
    priceRange: 'S/ 120 – S/ 240',
    description:
      'Paisajes nocturnos, balcones y escenas de biblioteca exhibidos en la galería del fondo.',
  },
  {
    code: 'LAM-03',
    technique: 'Tipografía móvil',
    title: 'Afiches, fajas y separadores',
    editionNote: 'Impresión local',
    priceRange: 'S/ 25 – S/ 55',
    description:
      'Piezas breves de taller pensadas para acompañar un regalo o enmarcar en formato A4 y A3.',
  },
];

const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-apartado',
    index: '01',
    question: '¿Cuánto tiempo guardan un libro apartado en mostrador?',
    answer:
      'Separamos tus ejemplares hasta por 7 días hábiles en Jr. Batalla de Junín 260. No cobramos adelanto: revisas la edición en mano y pagas recién al recogerla.',
  },
  {
    id: 'faq-clubes',
    index: '02',
    question: '¿Necesito comprar el libro para ir a un club o lectura?',
    answer:
      'No. Todas las lecturas en sala y clubes mensuales son de ingreso libre hasta completar aforo. Si ya tienes el título en casa o lo leíste en biblioteca, igual puedes confirmar tu cupo.',
  },
  {
    id: 'faq-pagos',
    index: '03',
    question: '¿Qué medios de pago aceptan en la casona?',
    answer:
      'Recibimos efectivo en soles, Yape, Plin y tarjetas de débito o crédito. Emitimos boleta o factura al instante en mostrador.',
  },
  {
    id: 'faq-consignacion',
    index: '04',
    question: '¿Reciben libros y fanzines de editoriales independientes?',
    answer:
      'Sí. Evaluamos consignaciones una vez al mes para proyectos de poesía, ensayo, narrativa breve y gráfica. Puedes dejar una muestra en mostrador o escribir a consignaciones@larebelde.pe.',
  },
];

const VISIT_DIRECTIONS = [
  {
    step: '01',
    text: 'Cruza el Puente de los Suspiros en dirección al mirador y la Bajada de Baños.',
  },
  {
    step: '02',
    text: 'Camina media cuadra por Jr. Batalla de Junín hacia el malecón.',
  },
  {
    step: '03',
    text: 'Casona color hueso a mano derecha, n.º 260. El timbre está junto al zaguán de madera.',
  },
];

const HOURS_LEDGER = [
  { label: 'Lunes a viernes', value: '10:00 – 19:00' },
  { label: 'Sábados', value: '10:00 – 19:00' },
  { label: 'Domingos y feriados', value: '12:00 – 19:00' },
  { label: 'Recojo de apartados', value: 'Hasta 7 días hábiles' },
  { label: 'Galería gráfica', value: 'Ingreso libre' },
];

const ROOM_RULES = [
  'Puedes traer café o infusión siempre que el vaso tenga tapa.',
  'Las fichas y libros de consulta se anotan con lápiz grafito en mesa.',
  'Silencio amable en la sala larga durante los clubes de lectura.',
  'Fotografías permitidas en galería del fondo sin flash ni trípode.',
];

function BookPlate({
  book,
  size = 'sm',
}: {
  book: BookEntry;
  size?: 'sm' | 'md';
}) {
  const dimensions =
    size === 'md'
      ? 'w-[136px] h-[196px] p-4'
      : 'w-[106px] h-[152px] p-3';

  return (
    <div
      className={`relative shrink-0 flex flex-col justify-between overflow-hidden select-none border rounded-none ${dimensions}`}
      style={{
        backgroundColor: book.coverBg,
        color: book.coverInk,
        borderColor: book.coverBg === '#161616' ? '#121212' : '#DCDCD8',
      }}
      aria-hidden="true"
    >
      {/* Subtle archival spine rule */}
      <div
        className="pointer-events-none absolute inset-y-0 left-2 w-px"
        style={{ backgroundColor: book.coverRule }}
      />

      {/* Variant framing hairlines */}
      {book.coverStyle === 'framed' && (
        <div
          className="pointer-events-none absolute inset-[7px] border"
          style={{ borderColor: book.coverRule }}
        />
      )}

      {book.coverStyle === 'archival' && (
        <div
          className="pointer-events-none absolute inset-y-0 right-0 w-3 border-l"
          style={{ borderColor: book.coverRule, backgroundColor: '#F8F8F6' }}
        />
      )}

      {book.coverStyle === 'band' && (
        <div
          className="pointer-events-none absolute inset-x-0 bottom-7 h-[18px] border-y flex items-center pl-4"
          style={{
            borderColor: book.coverRule,
            backgroundColor: '#FFFFFF',
          }}
        >
          <span
            className="text-[6px] uppercase tracking-[0.18em] text-[#555552]"
            style={{ fontFamily: 'var(--font-mono), monospace' }}
          >
            Ed. archivo
          </span>
        </div>
      )}

      {/* Top folio + pinpoint Swiss signal hairline */}
      <div className="relative z-10 flex items-center justify-between pl-1.5">
        <div className="flex items-center gap-1.5">
          <span className="h-[1px] w-3 bg-[#B91C1C]" />
          <span
            className="text-[8px] tabular-nums tracking-[0.14em]"
            style={{
              fontFamily: 'var(--font-mono), monospace',
              color: book.coverMuted,
            }}
          >
            {book.folio}
          </span>
        </div>
        <span
          className="text-[7px] uppercase tracking-[0.12em]"
          style={{
            fontFamily: 'var(--font-mono), monospace',
            color: book.coverMuted,
          }}
        >
          {book.pages} p.
        </span>
      </div>

      {/* Title & author block */}
      <div
        className={`relative z-10 pl-1.5 ${
          book.coverStyle === 'band' ? 'my-auto pb-3' : 'my-auto'
        } ${book.coverStyle === 'archival' ? 'pr-2.5' : ''}`}
      >
        <p
          className={`leading-[1.1] font-medium ${
            size === 'md' ? 'text-[15.5px]' : 'text-[12.5px]'
          }`}
          style={{ fontFamily: 'var(--font-newsreader), Georgia, serif' }}
        >
          {book.title}
        </p>
        {book.coverStyle === 'ruled' && (
          <div
            className="mt-2.5 h-px w-8"
            style={{ backgroundColor: '#B91C1C' }}
          />
        )}
        <p
          className="mt-2 text-[8px] uppercase tracking-[0.09em] leading-tight"
          style={{
            fontFamily: 'var(--font-space), sans-serif',
            color: book.coverMuted,
          }}
        >
          {book.author}
        </p>
      </div>

      {/* Bottom colophon line */}
      <div
        className="relative z-10 pl-1.5 pt-1.5 border-t flex items-center justify-between"
        style={{
          borderColor:
            book.coverStyle === 'band' ? 'transparent' : book.coverRule,
        }}
      >
        <span
          className="text-[6.5px] uppercase tracking-[0.12em] truncate"
          style={{
            fontFamily: 'var(--font-mono), monospace',
            color: book.coverMuted,
          }}
        >
          {book.category === 'Editorial Indie' ? 'Indie' : book.category}
        </span>
        <span
          className="text-[6.5px] uppercase tracking-[0.1em]"
          style={{
            fontFamily: 'var(--font-mono), monospace',
            color: book.coverMuted,
          }}
        >
          LR
        </span>
      </div>
    </div>
  );
}

function getMoodRationale(mood: ReadingMood): string {
  switch (mood) {
    case 'Nostalgia limeña':
      return 'su atmósfera costera y de memoria urbana dialoga con esa quietud limeña que buscabas';
    case 'Lucidez crítica':
      return 'sostiene una mirada aguda y honesta, sin concesiones ni fórmulas cómodas';
    case 'Asombro poético':
      return 'trabaja el ritmo y la imagen hasta renovar el modo en que uno escucha cada frase';
    case 'Ritmo nocturno':
      return 'acompaña bien las horas silenciosas con una cadencia íntima y contenida';
  }
}

function getFormatRationale(format: ReadingFormat): string {
  return format === 'Para regalar'
    ? 'Además, su tiraje cuidado lo vuelve un obsequio memorable con nuestra faja impresa.'
    : 'Además, es un ejemplar para leer sin apuro y dejar marcas a lápiz en los márgenes.';
}

export function LaRebeldeBookstoreSite() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<CatalogFilter>('Todos');
  const [activePressFilter, setActivePressFilter] =
    useState<PressFilter>('Todos');
  const [reservedIds, setReservedIds] = useState<string[]>(['canto-villano']);
  const [rsvpIds, setRsvpIds] = useState<string[]>([]);
  const [openFaqId, setOpenFaqId] = useState<string | null>('faq-apartado');
  const [requestTitle, setRequestTitle] = useState('');
  const [requestAuthor, setRequestAuthor] = useState('');
  const [requestEmail, setRequestEmail] = useState('');
  const [requestNotes, setRequestNotes] = useState('');
  const [requestError, setRequestError] = useState('');
  const [requestReceipt, setRequestReceipt] = useState<{
    folio: string;
    title: string;
    email: string;
  } | null>(null);
  const [mood, setMood] = useState<ReadingMood>('Nostalgia limeña');
  const [lengthPref, setLengthPref] = useState<ReadingLength>('Breve <150 págs');
  const [formatPref, setFormatPref] = useState<ReadingFormat>('Lectura lenta');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [listDrawerOpen, setListDrawerOpen] = useState(false);
  const [orderSubmitted, setOrderSubmitted] = useState(false);
  const [activeSection, setActiveSection] = useState<SectionId>('inicio');

  useEffect(() => {
    if (!listDrawerOpen && !mobileMenuOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setListDrawerOpen(false);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [listDrawerOpen, mobileMenuOpen]);

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const sectionIds: SectionId[] = [
      'inicio',
      'catalogo',
      'recomendador',
      'sellos',
      'agenda',
      'visita',
    ];
    const targets = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    if (targets.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveSection(visible[0].target.id as SectionId);
        }
      },
      { rootMargin: '-18% 0px -55% 0px', threshold: [0.1, 0.35, 0.6] }
    );

    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const featuredBook = useMemo(
    () => BOOKS.find((book) => book.id === 'canto-villano') ?? BOOKS[0],
    []
  );

  const filteredPresses = useMemo(() => {
    if (activePressFilter === 'Todos') return INDEPENDENT_PRESSES;
    return INDEPENDENT_PRESSES.filter(
      (press) => press.kind === activePressFilter
    );
  }, [activePressFilter]);

  const pressCounts = useMemo(() => {
    const counts: Record<PressFilter, number> = {
      Todos: INDEPENDENT_PRESSES.length,
      Editorial: 0,
      Gráfica: 0,
    };
    for (const press of INDEPENDENT_PRESSES) {
      counts[press.kind] += 1;
    }
    return counts;
  }, []);

  const totalPressTitles = useMemo(
    () =>
      filteredPresses.reduce((sum, press) => sum + press.titlesInStock, 0),
    [filteredPresses]
  );

  const filteredBooks = useMemo(() => {
    const normalized = searchQuery.trim().toLowerCase();
    return BOOKS.filter((book) => {
      const matchesCategory =
        activeCategory === 'Todos' || book.category === activeCategory;
      if (!matchesCategory) return false;
      if (!normalized) return true;
      return (
        book.title.toLowerCase().includes(normalized) ||
        book.author.toLowerCase().includes(normalized) ||
        book.publisher.toLowerCase().includes(normalized) ||
        book.category.toLowerCase().includes(normalized) ||
        book.secondaryLabel.toLowerCase().includes(normalized) ||
        book.isbn.toLowerCase().includes(normalized)
      );
    });
  }, [activeCategory, searchQuery]);

  const categoryCounts = useMemo(() => {
    const counts: Record<CatalogFilter, number> = {
      Todos: BOOKS.length,
      Poesía: 0,
      Narrativa: 0,
      Ensayo: 0,
      'Editorial Indie': 0,
    };
    for (const book of BOOKS) {
      counts[book.category] += 1;
    }
    return counts;
  }, []);

  const recommendation = useMemo(() => {
    const scored = BOOKS.map((book) => {
      const moodMatch = book.moods.includes(mood);
      const lengthMatch = book.lengthTier === lengthPref;
      const formatMatch = book.formats.includes(formatPref);
      const score =
        (moodMatch ? 4 : 0) +
        (lengthMatch ? 3 : 0) +
        (formatMatch ? 2 : 0) +
        (book.formats[0] === formatPref ? 1 : 0) +
        (book.moods[0] === mood ? 1 : 0);

      return { book, score, moodMatch, lengthMatch, formatMatch };
    }).sort((a, b) => b.score - a.score);

    const best = scored[0];
    const runnerUp = scored[1];
    const isExactMatch = best.moodMatch && best.lengthMatch && best.formatMatch;

    const lengthLabel =
      lengthPref === 'Breve <150 págs' ? 'breve' : lengthPref.toLowerCase();
    const tierLabel =
      best.book.lengthTier === 'Breve <150 págs'
        ? 'breve'
        : best.book.lengthTier.toLowerCase();
    const lengthNote = best.lengthMatch
      ? `en una extensión ${lengthLabel} (${best.book.pages} páginas)`
      : `con ${best.book.pages} páginas (extensión ${tierLabel}), la opción más cercana disponible en mesa para ese ánimo`;

    const reason = `Elegimos ${best.book.title} porque ${getMoodRationale(
      mood
    )}, ${lengthNote}. ${getFormatRationale(formatPref)}`;

    return {
      book: best.book,
      runnerUp: runnerUp.book,
      isExactMatch,
      reason,
    };
  }, [formatPref, lengthPref, mood]);

  const reservedBooks = useMemo(
    () => BOOKS.filter((book) => reservedIds.includes(book.id)),
    [reservedIds]
  );

  const reservedTotal = useMemo(
    () => reservedBooks.reduce((sum, book) => sum + book.price, 0),
    [reservedBooks]
  );

  const toggleReserve = (id: string) => {
    setOrderSubmitted(false);
    setReservedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleRsvp = (id: string) => {
    setRsvpIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setActiveCategory('Todos');
  };

  const handleSpecialRequestSubmit = (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    const cleanTitle = requestTitle.trim();
    const cleanEmail = requestEmail.trim();
    if (!cleanTitle) {
      setRequestError('Indica el título o tema que deseas encargar.');
      return;
    }
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setRequestError('Ingresa un correo electrónico válido para responderte.');
      return;
    }
    setRequestError('');
    const folioNum = String(40 + cleanTitle.length + reservedIds.length).padStart(
      3,
      '0'
    );
    setRequestReceipt({
      folio: `ENC-2026-${folioNum}`,
      title: cleanTitle,
      email: cleanEmail,
    });
    setRequestTitle('');
    setRequestAuthor('');
    setRequestEmail('');
    setRequestNotes('');
  };

  const isFeaturedReserved = reservedIds.includes(featuredBook.id);

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="min-h-screen w-full overflow-x-clip bg-[#F8F8F6] text-[#121212] selection:bg-[#121212] selection:text-[#F8F8F6]"
        style={{ fontFamily: 'var(--font-space), sans-serif' }}
      >
        {/* Single-row flat Swiss header aligned to the 12-column grid */}
        <header className="sticky top-0 z-40 w-full border-b border-[#DCDCD8] bg-[#F8F8F6]">
          <div className="mx-auto grid max-w-[1440px] grid-cols-12 items-center px-5 h-14 sm:px-8 lg:px-12">
            {/* Left: Brand marker */}
            <div className="col-span-6 lg:col-span-2 xl:col-span-3 flex items-center min-w-0">
              <a
                href="#inicio"
                onClick={() => {
                  setActiveSection('inicio');
                  setMobileMenuOpen(false);
                }}
                className="inline-flex items-center gap-2.5 whitespace-nowrap focus:outline-none focus-visible:underline"
              >
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 shrink-0 bg-[#B91C1C]"
                />
                <span
                  className="text-[13px] font-semibold uppercase tracking-[0.2em] text-[#121212]"
                  style={{ fontFamily: 'var(--font-space), sans-serif' }}
                >
                  LA REBELDE
                </span>
              </a>
            </div>

            {/* Center: Numbered archival navigation (desktop) */}
            <nav
              aria-label="Navegación principal"
              className="hidden lg:flex lg:col-span-8 xl:col-span-6 items-center justify-center gap-5 xl:gap-7"
            >
              {NAV_ITEMS.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <a
                    key={item.id}
                    href={item.href}
                    onClick={() => setActiveSection(item.id)}
                    className={`relative inline-flex items-baseline gap-1.5 py-1 text-[11.5px] uppercase tracking-[0.11em] transition-colors whitespace-nowrap ${
                      isActive
                        ? 'text-[#121212] font-medium'
                        : 'text-[#555552] hover:text-[#121212]'
                    }`}
                  >
                    <span
                      className="text-[10px] tabular-nums text-[#555552]"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      {item.index}
                    </span>
                    <span>{item.label}</span>
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 -bottom-[1px] h-[1.5px] bg-[#B91C1C]"
                      />
                    )}
                  </a>
                );
              })}
            </nav>

            {/* Right: Reading list trigger & mobile menu button */}
            <div className="col-span-6 lg:col-span-2 xl:col-span-3 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setListDrawerOpen(true);
                }}
                aria-label={`Abrir lista de lectura (${reservedIds.length} ${
                  reservedIds.length === 1 ? 'título apartado' : 'títulos apartados'
                })`}
                className="inline-flex items-center gap-2 border border-[#DCDCD8] bg-[#FFFFFF] px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.12em] text-[#121212] transition-colors hover:border-[#121212] rounded-none cursor-pointer whitespace-nowrap"
              >
                <span>Lista</span>
                <span
                  className="tabular-nums text-[#555552]"
                  style={{ fontFamily: 'var(--font-mono), monospace' }}
                >
                  ({reservedIds.length})
                </span>
              </button>

              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
                aria-expanded={mobileMenuOpen}
                className="inline-flex lg:hidden h-8 w-8 items-center justify-center border border-[#DCDCD8] bg-[#FFFFFF] text-[#121212] hover:border-[#121212] rounded-none cursor-pointer"
              >
                {mobileMenuOpen ? (
                  <X className="h-4 w-4" />
                ) : (
                  <Menu className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>
        </header>

        {/* Flat Swiss mobile navigation drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <div
              className="fixed inset-0 z-50 flex justify-end lg:hidden"
              role="dialog"
              aria-modal="true"
              aria-label="Menú de navegación"
            >
              <motion.button
                type="button"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                aria-label="Cerrar menú lateral"
                onClick={() => setMobileMenuOpen(false)}
                className="fixed inset-0 bg-[#121212]/35 cursor-default"
              />
              <motion.aside
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ duration: 0.26, ease: EASE_SWISS }}
                className="relative z-10 flex h-full w-[82vw] max-w-[320px] flex-col border-l border-[#DCDCD8] bg-[#F8F8F6] text-[#121212]"
              >
                <div className="flex h-14 items-center justify-between border-b border-[#DCDCD8] px-5">
                  <span className="inline-flex items-center gap-2.5 text-[12px] font-semibold uppercase tracking-[0.2em]">
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 bg-[#B91C1C]"
                    />
                    LA REBELDE
                  </span>
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen(false)}
                    aria-label="Cerrar menú"
                    className="flex h-8 w-8 items-center justify-center border border-[#DCDCD8] bg-[#FFFFFF] text-[#121212] hover:border-[#121212] rounded-none cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <nav aria-label="Navegación móvil" className="flex flex-col">
                  {NAV_ITEMS.map((item) => {
                    const isActive = activeSection === item.id;
                    return (
                      <a
                        key={item.id}
                        href={item.href}
                        onClick={() => {
                          setActiveSection(item.id);
                          setMobileMenuOpen(false);
                        }}
                        className="flex items-center justify-between border-b border-[#DCDCD8] px-5 py-4 text-[12.5px] uppercase tracking-[0.14em] text-[#121212] hover:bg-[#FFFFFF] transition-colors"
                      >
                        <span className="inline-flex items-center gap-3">
                          <span
                            className={`text-[10.5px] tabular-nums ${
                              isActive ? 'text-[#B91C1C]' : 'text-[#555552]'
                            }`}
                            style={{ fontFamily: 'var(--font-mono), monospace' }}
                          >
                            {item.index}
                          </span>
                          <span className={isActive ? 'font-medium' : ''}>
                            {item.label}
                          </span>
                        </span>
                        <ArrowUpRight className="h-3.5 w-3.5 text-[#555552]" />
                      </a>
                    );
                  })}

                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      setListDrawerOpen(true);
                    }}
                    className="flex items-center justify-between border-b border-[#DCDCD8] bg-[#FFFFFF] px-5 py-4 text-[12.5px] font-medium uppercase tracking-[0.14em] text-[#121212] hover:bg-[#121212] hover:text-[#FFFFFF] transition-colors cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <Bookmark className="h-3.5 w-3.5" />
                      <span>Lista de lectura</span>
                    </span>
                    <span
                      className="text-[11px] tabular-nums"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      ({reservedIds.length})
                    </span>
                  </button>
                </nav>

                <div className="mt-auto border-t border-[#DCDCD8] px-5 py-6 pb-20 space-y-1.5">
                  <p
                    className="text-[10px] uppercase tracking-[0.14em] text-[#555552]"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    Barranco · Lima
                  </p>
                  <p className="text-[13px] font-medium text-[#121212]">
                    Jr. Batalla de Junín 260
                  </p>
                  <p
                    className="text-[10.5px] text-[#555552]"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    Lun–Sáb 10:00–19:00 · Dom 12:00–19:00
                  </p>
                </div>
              </motion.aside>
            </div>
          )}
        </AnimatePresence>

        <main>
          {/* Hero: Full-width Swiss poster band + 3-column hairline spread */}
          <section
            id="inicio"
            className="scroll-mt-16 border-b border-[#DCDCD8] bg-[#F8F8F6]"
          >
            {/* Full-width top poster band */}
            <div className="border-b border-[#DCDCD8]">
              <div className="mx-auto max-w-[1440px] px-5 py-10 sm:px-8 sm:py-12 lg:px-12 lg:py-14">
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.42, ease: EASE_SWISS }}
                  className="grid grid-cols-1 lg:grid-cols-12 gap-y-5"
                >
                  <div className="lg:col-span-12 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        aria-hidden="true"
                        className="h-[1px] w-7 shrink-0 bg-[#B91C1C]"
                      />
                      <p
                        className="text-[10.5px] uppercase tracking-[0.16em] text-[#555552]"
                        style={{ fontFamily: 'var(--font-mono), monospace' }}
                      >
                        JR. BATALLA DE JUNÍN 260 · BARRANCO · EDICIÓN ARCHIVO
                      </p>
                    </div>
                    <p
                      className="hidden sm:block text-[10px] uppercase tracking-[0.16em] text-[#555552] tabular-nums"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      ED. 14 · LIMA, PE · 08 EN MESA
                    </p>
                  </div>

                  <h1
                    className="lg:col-span-11 max-w-[18ch] text-[clamp(2.35rem,6.9vw,6.1rem)] font-medium leading-[0.94] tracking-[-0.04em] text-[#121212] text-left"
                    style={{ fontFamily: 'var(--font-space), sans-serif' }}
                  >
                    Libros elegidos por personas.
                  </h1>
                </motion.div>
              </div>
            </div>

            {/* 12-col hairline-divided 3-column spread */}
            <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
              <div className="grid grid-cols-1 lg:grid-cols-12 lg:divide-x lg:divide-[#DCDCD8]">
                {/* Col 1–3: Curatorial manifesto, hours & primary CTAs */}
                <div className="lg:col-span-3 flex flex-col justify-between gap-8 border-b border-[#DCDCD8] py-8 lg:border-b-0 lg:py-10 lg:pr-8 min-w-0">
                  <div>
                    <p
                      className="text-[10px] uppercase tracking-[0.16em] text-[#555552]"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      00 · Manifiesto
                    </p>
                    <p className="mt-4 text-[14.5px] leading-[1.64] text-[#555552]">
                      Reunimos literatura escrita por mujeres, poesía, ensayo y
                      sellos independientes latinoamericanos cerca del Puente de
                      los Suspiros. Cada título llega a mesa tras una lectura
                      real, nunca por algoritmo.
                    </p>
                  </div>

                  <div className="space-y-6">
                    <div className="border-t border-[#DCDCD8] pt-5 space-y-1.5">
                      <p
                        className="text-[10px] uppercase tracking-[0.15em] text-[#555552]"
                        style={{ fontFamily: 'var(--font-mono), monospace' }}
                      >
                        Horario de sala
                      </p>
                      <p className="text-[13px] font-medium text-[#121212]">
                        Lun–Sáb 10–19 h · Dom 12–19 h
                      </p>
                      <p
                        className="italic text-[13.5px] text-[#555552]"
                        style={{
                          fontFamily: 'var(--font-newsreader), Georgia, serif',
                        }}
                      >
                        Ingreso libre · Sala de lectura y galería
                      </p>
                    </div>

                    <div className="flex flex-col gap-2.5">
                      <a
                        href="#catalogo"
                        className="inline-flex w-full items-center justify-center gap-2.5 bg-[#121212] px-5 py-3 text-[11.5px] font-medium uppercase tracking-[0.12em] text-[#FFFFFF] transition-colors hover:bg-[#2E2E2C] rounded-none whitespace-nowrap"
                      >
                        Explorar catálogo
                        <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                      </a>
                      <a
                        href="#recomendador"
                        className="inline-flex w-full items-center justify-center gap-2 border border-[#121212] bg-transparent px-5 py-3 text-[11.5px] font-medium uppercase tracking-[0.12em] text-[#121212] transition-colors hover:bg-[#FFFFFF] rounded-none whitespace-nowrap"
                      >
                        Recomendador
                      </a>
                    </div>
                  </div>
                </div>

                {/* Col 4–8: Unobstructed sharp-edged photograph + Swiss caption */}
                <div className="lg:col-span-5 flex flex-col justify-center border-b border-[#DCDCD8] py-8 lg:border-b-0 lg:px-8 lg:py-10 min-w-0">
                  <motion.figure
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.45,
                      delay: 0.05,
                      ease: EASE_SWISS,
                    }}
                    className="w-full"
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden border border-[#DCDCD8] bg-[#EAE6DD] rounded-none">
                      <img
                        src="/images/projects/libreria-la-rebelde.webp"
                        alt="Sala principal y mesa de lectura de Librería La Rebelde en Barranco, con estanterías de madera y lámpara de bronce"
                        className="h-full w-full object-cover object-center rounded-none block"
                      />
                    </div>
                    <figcaption className="mt-3 border-t border-[#DCDCD8] pt-3 text-left">
                      <p
                        className="text-[10px] uppercase tracking-[0.14em] text-[#121212] leading-relaxed"
                        style={{ fontFamily: 'var(--font-mono), monospace' }}
                      >
                        ARCHIVO BARRANCO · 08 TÍTULOS EN MESA · 06 SELLOS
                      </p>
                      <p
                        className="mt-1 italic text-[14px] text-[#555552]"
                        style={{
                          fontFamily: 'var(--font-newsreader), Georgia, serif',
                        }}
                      >
                        Sala de lectura y archivo principal en la casona · dom.
                        12–19 h.
                      </p>
                    </figcaption>
                  </motion.figure>
                </div>

                {/* Col 9–12: Featured desk pick wired to live reading list */}
                <div className="lg:col-span-4 flex flex-col justify-between gap-6 py-8 lg:py-10 lg:pl-8 min-w-0">
                  <div>
                    <div className="flex items-center justify-between gap-2 border-b border-[#DCDCD8] pb-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          aria-hidden="true"
                          className="h-[1px] w-5 shrink-0 bg-[#B91C1C]"
                        />
                        <span
                          className="text-[10px] uppercase tracking-[0.15em] text-[#121212] truncate"
                          style={{ fontFamily: 'var(--font-mono), monospace' }}
                        >
                          En Mesa Esta Semana
                        </span>
                      </div>
                      <span
                        className="text-[10px] tabular-nums tracking-[0.1em] text-[#555552] shrink-0"
                        style={{ fontFamily: 'var(--font-mono), monospace' }}
                      >
                        {featuredBook.isbn}
                      </span>
                    </div>

                    <div className="mt-5 flex flex-col sm:flex-row lg:flex-col xl:flex-row gap-5 min-w-0">
                      <BookPlate book={featuredBook} size="sm" />
                      <div className="min-w-0 flex-1">
                        <p
                          className="text-[10px] uppercase tracking-[0.13em] text-[#555552]"
                          style={{ fontFamily: 'var(--font-mono), monospace' }}
                        >
                          {featuredBook.secondaryLabel} · {featuredBook.pages}{' '}
                          p.
                        </p>
                        <h2
                          className="mt-1.5 text-[1.6rem] font-medium leading-[1.08] text-[#121212]"
                          style={{
                            fontFamily: 'var(--font-newsreader), Georgia, serif',
                          }}
                        >
                          {featuredBook.title}
                        </h2>
                        <p className="mt-1 text-[13.5px] font-medium text-[#121212]">
                          {featuredBook.author}
                        </p>
                        <p
                          className="mt-1 text-[10.5px] text-[#555552]"
                          style={{ fontFamily: 'var(--font-mono), monospace' }}
                        >
                          {featuredBook.publisher} · {featuredBook.editionYear}
                        </p>
                      </div>
                    </div>

                    <blockquote
                      className="mt-5 border-l border-[#B91C1C] pl-3.5 italic text-[14.5px] leading-[1.58] text-[#121212]"
                      style={{
                        fontFamily: 'var(--font-newsreader), Georgia, serif',
                      }}
                    >
                      “{featuredBook.note}”
                    </blockquote>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#DCDCD8] pt-4">
                    <div>
                      <p
                        className="text-[24px] font-medium tabular-nums leading-none text-[#121212]"
                        style={{
                          fontFamily: 'var(--font-newsreader), Georgia, serif',
                        }}
                      >
                        S/ {featuredBook.price}
                      </p>
                      <p
                        className="mt-1 text-[10px] uppercase tracking-[0.1em] text-[#555552]"
                        style={{ fontFamily: 'var(--font-mono), monospace' }}
                      >
                        {featuredBook.stockNote}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleReserve(featuredBook.id)}
                      aria-pressed={isFeaturedReserved}
                      className={`inline-flex items-center justify-center gap-2 border px-5 py-2.5 text-[11px] font-medium uppercase tracking-[0.12em] transition-colors rounded-none cursor-pointer whitespace-nowrap ${
                        isFeaturedReserved
                          ? 'border-[#121212] bg-[#121212] text-[#FFFFFF] hover:bg-[#2E2E2C]'
                          : 'border-[#121212] bg-[#FFFFFF] text-[#121212] hover:bg-[#121212] hover:text-[#FFFFFF]'
                      }`}
                    >
                      {isFeaturedReserved ? (
                        <>
                          <BookmarkCheck className="h-3.5 w-3.5 shrink-0" />
                          En lista
                        </>
                      ) : (
                        <>
                          <Bookmark className="h-3.5 w-3.5 shrink-0" />
                          Apartar
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Section 01: Archival Catalog Grid */}
          <section
            id="catalogo"
            className="scroll-mt-16 border-b border-[#DCDCD8] bg-[#F8F8F6] py-16 sm:py-20 lg:py-24"
          >
            <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
              {/* Section Heading aligned to 12-col grid */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pb-8 border-b border-[#DCDCD8] items-end">
                <div className="lg:col-span-5">
                  <div className="flex items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className="h-[1px] w-5 bg-[#B91C1C]"
                    />
                    <span
                      className="text-[10.5px] uppercase tracking-[0.16em] text-[#555552]"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      01 · Catálogo
                    </span>
                  </div>
                  <h2
                    className="mt-3 text-[2rem] sm:text-[2.65rem] font-medium leading-[1.02] tracking-[-0.03em] text-[#121212]"
                    style={{ fontFamily: 'var(--font-space), sans-serif' }}
                  >
                    Mesa de lectura
                  </h2>
                </div>

                <div className="lg:col-span-7 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
                  <p className="max-w-[46ch] text-[14.5px] leading-[1.6] text-[#555552]">
                    Filtra por línea editorial o busca por título, autor, sello
                    o código de archivo. Aparta ejemplares para revisarlos en
                    mostrador sin pago anticipado.
                  </p>
                  <p
                    className="shrink-0 text-[10.5px] uppercase tracking-[0.14em] text-[#555552] tabular-nums"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    {filteredBooks.length} / {BOOKS.length} títulos
                  </p>
                </div>
              </div>

              {/* Controls: flat text tabs with #B91C1C active rule + underlined search */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 py-6 items-end">
                <div
                  role="tablist"
                  aria-label="Filtrar catálogo por categoría"
                  className="lg:col-span-8 flex flex-wrap items-center gap-x-6 gap-y-3 border-b border-[#DCDCD8] pb-3 lg:pb-2"
                >
                  {CATALOG_FILTERS.map((filter) => {
                    const isActive = activeCategory === filter;
                    return (
                      <button
                        key={filter}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => setActiveCategory(filter)}
                        className={`relative inline-flex items-baseline gap-1.5 pb-1 lg:pb-2 lg:-mb-[9px] text-[12px] uppercase tracking-[0.1em] transition-colors cursor-pointer whitespace-nowrap ${
                          isActive
                            ? 'text-[#121212] font-medium border-b-2 border-[#B91C1C]'
                            : 'text-[#555552] border-b-2 border-transparent hover:text-[#121212]'
                        }`}
                      >
                        <span>{filter}</span>
                        <span
                          className="text-[10px] tabular-nums text-[#555552]"
                          style={{ fontFamily: 'var(--font-mono), monospace' }}
                        >
                          {String(categoryCounts[filter]).padStart(2, '0')}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="lg:col-span-4 relative">
                  <Search
                    className="pointer-events-none absolute left-0 top-1/2 h-4 w-4 -translate-y-1/2 text-[#555552]"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    placeholder="Buscar título, autor o LR-978..."
                    aria-label="Buscar libros en el catálogo"
                    className="w-full border-0 border-b border-[#121212] bg-transparent py-2 pl-6 pr-7 text-[13.5px] text-[#121212] placeholder:text-[#555552] rounded-none focus:outline-none focus:border-[#B91C1C]"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Limpiar búsqueda"
                      className="absolute right-0 top-1/2 -translate-y-1/2 p-1 text-[#555552] hover:text-[#121212] cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {(activeCategory !== 'Todos' || searchQuery) && (
                <div className="mb-5 flex items-center justify-end">
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="border-b border-[#B91C1C] pb-0.5 text-[11px] uppercase tracking-[0.12em] text-[#121212] hover:text-[#B91C1C] transition-colors cursor-pointer"
                  >
                    Restablecer filtros
                  </button>
                </div>
              )}

              {/* Crisp hairline-bordered 12-column Swiss catalog matrix */}
              {filteredBooks.length > 0 ? (
                <div className="grid grid-cols-1 lg:grid-cols-12 border-t border-l border-[#DCDCD8]">
                  {filteredBooks.map((book) => {
                    const isReserved = reservedIds.includes(book.id);

                    return (
                      <motion.article
                        key={book.id}
                        layout
                        initial={{ opacity: 0, y: 8 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.12 }}
                        transition={{ duration: 0.28, ease: EASE_SWISS }}
                        className="lg:col-span-6 flex flex-col justify-between border-r border-b border-[#DCDCD8] bg-[#FFFFFF] p-6 sm:p-8 min-w-0"
                      >
                        <div>
                          {/* Folio metadata hairline strip */}
                          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DCDCD8] pb-3 mb-6">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span
                                className="text-[10.5px] tabular-nums tracking-[0.12em] text-[#121212]"
                                style={{
                                  fontFamily: 'var(--font-mono), monospace',
                                }}
                              >
                                {book.isbn}
                              </span>
                              <span
                                className="text-[#DCDCD8]"
                                aria-hidden="true"
                              >
                                /
                              </span>
                              <span
                                className="text-[10px] uppercase tracking-[0.12em] text-[#555552] truncate"
                                style={{
                                  fontFamily: 'var(--font-mono), monospace',
                                }}
                              >
                                {book.category}
                              </span>
                              {book.featuredBadge && (
                                <span
                                  className="hidden sm:inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.12em] text-[#121212]"
                                  style={{
                                    fontFamily: 'var(--font-mono), monospace',
                                  }}
                                >
                                  <span
                                    aria-hidden="true"
                                    className="h-1.5 w-1.5 bg-[#B91C1C] shrink-0"
                                  />
                                  {book.featuredBadge}
                                </span>
                              )}
                            </div>

                            <span
                              className="text-[10.5px] tabular-nums tracking-[0.1em] text-[#555552] shrink-0"
                              style={{
                                fontFamily: 'var(--font-mono), monospace',
                              }}
                            >
                              {book.pages} p.
                            </span>
                          </div>

                          {/* BookPlate + archival description */}
                          <div className="flex flex-col sm:flex-row gap-6 min-w-0">
                            <div className="flex sm:block items-start justify-between gap-4 shrink-0">
                              <BookPlate book={book} />
                              <div className="sm:hidden text-right">
                                <p
                                  className="text-[10px] uppercase tracking-[0.12em] text-[#555552]"
                                  style={{
                                    fontFamily: 'var(--font-mono), monospace',
                                  }}
                                >
                                  {book.secondaryLabel}
                                </p>
                                <p
                                  className="mt-1.5 text-[24px] font-medium tabular-nums leading-none text-[#121212]"
                                  style={{
                                    fontFamily:
                                      'var(--font-newsreader), Georgia, serif',
                                  }}
                                >
                                  S/ {book.price}
                                </p>
                                <p
                                  className="mt-1.5 text-[10px] text-[#555552]"
                                  style={{
                                    fontFamily: 'var(--font-mono), monospace',
                                  }}
                                >
                                  {book.stockNote}
                                </p>
                              </div>
                            </div>

                            <div className="flex flex-1 flex-col min-w-0">
                              <p
                                className="hidden sm:block text-[10px] uppercase tracking-[0.13em] text-[#555552]"
                                style={{
                                  fontFamily: 'var(--font-mono), monospace',
                                }}
                              >
                                {book.secondaryLabel}
                              </p>
                              <h3
                                className="sm:mt-1.5 text-[1.55rem] font-medium leading-[1.12] text-[#121212]"
                                style={{
                                  fontFamily:
                                    'var(--font-newsreader), Georgia, serif',
                                }}
                              >
                                {book.title}
                              </h3>
                              <p className="mt-1 text-[13.5px] font-medium text-[#121212]">
                                {book.author}
                              </p>
                              <p
                                className="mt-1 text-[10.5px] text-[#555552]"
                                style={{
                                  fontFamily: 'var(--font-mono), monospace',
                                }}
                              >
                                {book.publisher} · {book.editionYear}
                              </p>

                              <p
                                className="mt-4 border-l border-[#DCDCD8] pl-3.5 italic text-[14.5px] leading-[1.58] text-[#555552]"
                                style={{
                                  fontFamily:
                                    'var(--font-newsreader), Georgia, serif',
                                }}
                              >
                                “{book.note}”
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Price + flat action */}
                        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#DCDCD8] pt-4">
                          <div className="hidden sm:flex items-baseline gap-3">
                            <span
                              className="text-[22px] font-medium tabular-nums leading-none text-[#121212]"
                              style={{
                                fontFamily:
                                  'var(--font-newsreader), Georgia, serif',
                              }}
                            >
                              S/ {book.price}
                            </span>
                            <span
                              className="text-[10px] uppercase tracking-[0.1em] text-[#555552]"
                              style={{
                                fontFamily: 'var(--font-mono), monospace',
                              }}
                            >
                              {book.stockNote}
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() => toggleReserve(book.id)}
                            aria-pressed={isReserved}
                            className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 border px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.12em] transition-colors rounded-none cursor-pointer ${
                              isReserved
                                ? 'border-[#121212] bg-[#121212] text-[#FFFFFF] hover:bg-[#2E2E2C]'
                                : 'border-[#121212] bg-[#FFFFFF] text-[#121212] hover:bg-[#121212] hover:text-[#FFFFFF]'
                            }`}
                          >
                            {isReserved ? (
                              <>
                                <BookmarkCheck className="h-3.5 w-3.5 shrink-0" />
                                En lista
                              </>
                            ) : (
                              <>
                                <Bookmark className="h-3.5 w-3.5 shrink-0" />
                                Apartar
                              </>
                            )}
                          </button>
                        </div>
                      </motion.article>
                    );
                  })}
                </div>
              ) : (
                <div className="border border-[#DCDCD8] bg-[#FFFFFF] px-6 py-16 text-center">
                  <p
                    className="text-[10.5px] uppercase tracking-[0.16em] text-[#555552]"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    Sin coincidencias
                  </p>
                  <p
                    className="mt-3 text-[1.45rem] italic text-[#121212]"
                    style={{
                      fontFamily: 'var(--font-newsreader), Georgia, serif',
                    }}
                  >
                    No encontramos ejemplares para “{searchQuery}”.
                  </p>
                  <p className="mt-2 text-[14px] text-[#555552]">
                    Prueba con otro autor, editorial o código de archivo.
                  </p>
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="mt-6 bg-[#121212] px-6 py-3 text-[11.5px] font-medium uppercase tracking-[0.12em] text-[#FFFFFF] hover:bg-[#2E2E2C] transition-colors rounded-none cursor-pointer"
                  >
                    Ver los 8 títulos
                  </button>
                </div>
              )}
            </div>
          </section>

          {/* Section 02: 3-Column Swiss Decision Matrix Recommender */}
          <section
            id="recomendador"
            className="scroll-mt-16 border-b border-[#DCDCD8] bg-[#F8F8F6] py-16 sm:py-20 lg:py-24"
          >
            <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pb-8 border-b border-[#DCDCD8] items-end">
                <div className="lg:col-span-5">
                  <div className="flex items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className="h-[1px] w-5 bg-[#B91C1C]"
                    />
                    <span
                      className="text-[10.5px] uppercase tracking-[0.16em] text-[#555552]"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      02 · Recomendador
                    </span>
                  </div>
                  <h2
                    className="mt-3 text-[2rem] sm:text-[2.65rem] font-medium leading-[1.02] tracking-[-0.03em] text-[#121212]"
                    style={{ fontFamily: 'var(--font-space), sans-serif' }}
                  >
                    Consulta en mostrador
                  </h2>
                </div>
                <div className="lg:col-span-7">
                  <p className="max-w-[56ch] text-[14.5px] leading-[1.6] text-[#555552]">
                    Elige ánimo, extensión y formato. La ficha inferior se
                    recalcula al instante con la recomendación más afín en mesa
                    y una breve nota curatorial.
                  </p>
                </div>
              </div>

              {/* Strict 3-column decision matrix */}
              <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 border border-[#DCDCD8] bg-[#FFFFFF] divide-y lg:divide-y-0 lg:divide-x divide-[#DCDCD8]">
                {/* Col 1: Mood */}
                <div
                  role="group"
                  aria-labelledby="rec-mood-label"
                  className="flex flex-col min-w-0"
                >
                  <div
                    id="rec-mood-label"
                    className="w-full border-b border-[#DCDCD8] bg-[#F8F8F6] px-5 py-3.5 text-left"
                  >
                    <span
                      className="text-[10.5px] uppercase tracking-[0.15em] text-[#555552]"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      01 Ánimo
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col divide-y divide-[#DCDCD8]">
                    {MOOD_OPTIONS.map((option) => {
                      const active = mood === option.value;
                      return (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() => setMood(option.value)}
                          aria-pressed={active}
                          className={`flex flex-1 flex-col items-start justify-center px-5 py-4 text-left transition-colors rounded-none cursor-pointer ${
                            active
                              ? 'bg-[#121212] text-[#FFFFFF]'
                              : 'bg-[#FFFFFF] text-[#121212] hover:bg-[#F8F8F6]'
                          }`}
                        >
                          <span className="text-[13.5px] font-medium">
                            {option.value}
                          </span>
                          <span
                            className={`mt-1 text-[12px] leading-snug ${
                              active ? 'text-[#DCDCD8]' : 'text-[#555552]'
                            }`}
                          >
                            {option.hint}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Col 2: Length */}
                <div
                  role="group"
                  aria-labelledby="rec-length-label"
                  className="flex flex-col min-w-0"
                >
                  <div
                    id="rec-length-label"
                    className="w-full border-b border-[#DCDCD8] bg-[#F8F8F6] px-5 py-3.5 text-left"
                  >
                    <span
                      className="text-[10.5px] uppercase tracking-[0.15em] text-[#555552]"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      02 Extensión
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col divide-y divide-[#DCDCD8]">
                    {LENGTH_OPTIONS.map((option) => {
                      const active = lengthPref === option.value;
                      return (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() => setLengthPref(option.value)}
                          aria-pressed={active}
                          className={`flex flex-1 flex-col items-start justify-center px-5 py-4 text-left transition-colors rounded-none cursor-pointer ${
                            active
                              ? 'bg-[#121212] text-[#FFFFFF]'
                              : 'bg-[#FFFFFF] text-[#121212] hover:bg-[#F8F8F6]'
                          }`}
                        >
                          <span className="text-[13.5px] font-medium">
                            {option.value === 'Breve <150 págs'
                              ? 'Breve (<150 págs.)'
                              : option.value}
                          </span>
                          <span
                            className={`mt-1 text-[12px] leading-snug ${
                              active ? 'text-[#DCDCD8]' : 'text-[#555552]'
                            }`}
                          >
                            {option.hint}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Col 3: Format */}
                <div
                  role="group"
                  aria-labelledby="rec-format-label"
                  className="flex flex-col min-w-0"
                >
                  <div
                    id="rec-format-label"
                    className="w-full border-b border-[#DCDCD8] bg-[#F8F8F6] px-5 py-3.5 text-left"
                  >
                    <span
                      className="text-[10.5px] uppercase tracking-[0.15em] text-[#555552]"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      03 Formato
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col divide-y divide-[#DCDCD8]">
                    {FORMAT_OPTIONS.map((option) => {
                      const active = formatPref === option.value;
                      return (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() => setFormatPref(option.value)}
                          aria-pressed={active}
                          className={`flex flex-1 flex-col items-start justify-center px-5 py-4 text-left transition-colors rounded-none cursor-pointer ${
                            active
                              ? 'bg-[#121212] text-[#FFFFFF]'
                              : 'bg-[#FFFFFF] text-[#121212] hover:bg-[#F8F8F6]'
                          }`}
                        >
                          <span className="text-[13.5px] font-medium">
                            {option.value}
                          </span>
                          <span
                            className={`mt-1 text-[12px] leading-snug ${
                              active ? 'text-[#DCDCD8]' : 'text-[#555552]'
                            }`}
                          >
                            {option.hint}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Serene single-column recommendation sheet */}
              <div className="mt-6 border border-[#DCDCD8] bg-[#FFFFFF]">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DCDCD8] px-6 py-3.5">
                  <span
                    className="inline-flex items-center gap-2 text-[10.5px] uppercase tracking-[0.15em] text-[#121212]"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 bg-[#B91C1C]"
                    />
                    {recommendation.isExactMatch
                      ? 'Ficha recomendada'
                      : 'Alternativa cercana en mesa'}
                  </span>
                  <span
                    className="text-[10.5px] tabular-nums uppercase tracking-[0.12em] text-[#555552]"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    {recommendation.book.isbn} · {recommendation.book.category} ·{' '}
                    {recommendation.book.pages} p.
                  </span>
                </div>

                <div className="p-6 sm:p-8 lg:p-10">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={recommendation.book.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.22, ease: EASE_SWISS }}
                      className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start"
                    >
                      <div className="md:col-span-3 flex items-start">
                        <BookPlate book={recommendation.book} size="md" />
                      </div>

                      <div className="md:col-span-6 min-w-0">
                        <h3
                          className="text-[1.95rem] sm:text-[2.25rem] font-medium leading-[1.08] text-[#121212]"
                          style={{
                            fontFamily: 'var(--font-newsreader), Georgia, serif',
                          }}
                        >
                          {recommendation.book.title}
                        </h3>
                        <p className="mt-2 text-[14px] font-medium text-[#121212]">
                          {recommendation.book.author}
                        </p>
                        <p
                          className="mt-1 text-[10.5px] text-[#555552]"
                          style={{ fontFamily: 'var(--font-mono), monospace' }}
                        >
                          {recommendation.book.publisher} ·{' '}
                          {recommendation.book.editionYear} ·{' '}
                          {recommendation.book.stockNote}
                        </p>

                        <div className="mt-6 border-t border-[#DCDCD8] pt-5">
                          <p
                            className="text-[10px] uppercase tracking-[0.15em] text-[#555552]"
                            style={{ fontFamily: 'var(--font-mono), monospace' }}
                          >
                            Nota del librero
                          </p>
                          <p
                            className="mt-2 max-w-[60ch] italic text-[16px] leading-[1.64] text-[#121212]"
                            style={{
                              fontFamily:
                                'var(--font-newsreader), Georgia, serif',
                            }}
                          >
                            {recommendation.reason}
                          </p>
                        </div>
                      </div>

                      <div className="md:col-span-3 flex flex-col md:items-end justify-between gap-5 md:border-l md:border-[#DCDCD8] md:pl-8 h-full">
                        <div className="md:text-right">
                          <p
                            className="text-[10px] uppercase tracking-[0.14em] text-[#555552]"
                            style={{ fontFamily: 'var(--font-mono), monospace' }}
                          >
                            Precio en tienda
                          </p>
                          <p
                            className="mt-1 text-[2rem] font-medium tabular-nums leading-none text-[#121212]"
                            style={{
                              fontFamily:
                                'var(--font-newsreader), Georgia, serif',
                            }}
                          >
                            S/ {recommendation.book.price}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => toggleReserve(recommendation.book.id)}
                          aria-pressed={reservedIds.includes(
                            recommendation.book.id
                          )}
                          className={`w-full inline-flex items-center justify-center gap-2 border px-5 py-3 text-[11.5px] font-medium uppercase tracking-[0.12em] transition-colors rounded-none cursor-pointer ${
                            reservedIds.includes(recommendation.book.id)
                              ? 'border-[#121212] bg-[#FFFFFF] text-[#121212] hover:bg-[#F8F8F6]'
                              : 'border-[#121212] bg-[#121212] text-[#FFFFFF] hover:bg-[#2E2E2C]'
                          }`}
                        >
                          {reservedIds.includes(recommendation.book.id) ? (
                            <>
                              <BookmarkCheck className="h-3.5 w-3.5 shrink-0" />
                              En lista
                            </>
                          ) : (
                            <>
                              <Bookmark className="h-3.5 w-3.5 shrink-0" />
                              Agregar a lista
                            </>
                          )}
                        </button>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>

                {/* Runner-up row */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#DCDCD8] bg-[#F8F8F6] px-6 py-3.5">
                  <p className="text-[13px] text-[#555552] min-w-0">
                    <span
                      className="mr-2 text-[10px] uppercase tracking-[0.14em]"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      También sugerimos:
                    </span>
                    <span
                      className="italic text-[#121212]"
                      style={{
                        fontFamily: 'var(--font-newsreader), Georgia, serif',
                      }}
                    >
                      {recommendation.runnerUp.title}
                    </span>
                    <span className="ml-1.5 text-[12px] text-[#555552]">
                      — {recommendation.runnerUp.author}
                    </span>
                  </p>
                  <button
                    type="button"
                    onClick={() => toggleReserve(recommendation.runnerUp.id)}
                    className="shrink-0 border-b border-[#121212] pb-0.5 text-[11px] uppercase tracking-[0.12em] text-[#121212] hover:border-[#B91C1C] hover:text-[#B91C1C] transition-colors cursor-pointer"
                  >
                    {reservedIds.includes(recommendation.runnerUp.id)
                      ? 'En lista'
                      : 'Agregar a lista'}
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Section 03: Independent Presses Directory & Print Gallery */}
          <section
            id="sellos"
            className="scroll-mt-16 border-b border-[#DCDCD8] bg-[#F8F8F6] py-16 sm:py-20 lg:py-24"
          >
            <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pb-8 border-b border-[#DCDCD8] items-end">
                <div className="lg:col-span-6">
                  <div className="flex items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className="h-[1px] w-5 bg-[#B91C1C]"
                    />
                    <span
                      className="text-[10.5px] uppercase tracking-[0.16em] text-[#555552]"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      03 · Sellos y galería
                    </span>
                  </div>
                  <h2
                    className="mt-3 text-[2rem] sm:text-[2.65rem] font-medium leading-[1.02] tracking-[-0.03em] text-[#121212]"
                    style={{ fontFamily: 'var(--font-space), sans-serif' }}
                  >
                    Sellos independientes y gráfica
                  </h2>
                </div>

                <div className="lg:col-span-6 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
                  <p className="max-w-[46ch] text-[14.5px] leading-[1.6] text-[#555552]">
                    Directorio de seis editoriales y talleres gráficos
                    latinoamericanos que mantenemos en mesa y sala del fondo en
                    Barranco.
                  </p>
                  <p
                    className="shrink-0 text-[10.5px] uppercase tracking-[0.14em] text-[#555552] tabular-nums"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    {totalPressTitles} títulos en stock
                  </p>
                </div>
              </div>

              {/* Filter tabs matching Section 01 */}
              <div
                role="tablist"
                aria-label="Filtrar sellos por línea"
                className="flex flex-wrap items-center gap-x-6 gap-y-3 border-b border-[#DCDCD8] pt-6 pb-3"
              >
                {PRESS_FILTERS.map((filter) => {
                  const isActive = activePressFilter === filter;
                  const label =
                    filter === 'Gráfica' ? 'Gráfica y risografía' : filter;
                  return (
                    <button
                      key={filter}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActivePressFilter(filter)}
                      className={`relative inline-flex items-baseline gap-1.5 pb-1 lg:pb-3 lg:-mb-[13px] text-[12px] uppercase tracking-[0.1em] transition-colors cursor-pointer whitespace-nowrap ${
                        isActive
                          ? 'text-[#121212] font-medium border-b-2 border-[#B91C1C]'
                          : 'text-[#555552] border-b-2 border-transparent hover:text-[#121212]'
                      }`}
                    >
                      <span>{label}</span>
                      <span
                        className="text-[10px] tabular-nums text-[#555552]"
                        style={{ fontFamily: 'var(--font-mono), monospace' }}
                      >
                        {String(pressCounts[filter]).padStart(2, '0')}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Swiss directory table */}
              <div className="mt-6 border border-[#DCDCD8] bg-[#FFFFFF]">
                <div
                  className="hidden lg:grid lg:grid-cols-12 gap-6 border-b border-[#121212] bg-[#F8F8F6] px-6 py-3 text-[10px] uppercase tracking-[0.15em] text-[#555552]"
                  style={{ fontFamily: 'var(--font-mono), monospace' }}
                >
                  <div className="lg:col-span-3">Sello / Taller</div>
                  <div className="lg:col-span-2">Ciudad / País</div>
                  <div className="lg:col-span-5">Línea editorial y técnica</div>
                  <div className="lg:col-span-2 text-right">En existencia</div>
                </div>

                <div className="divide-y divide-[#DCDCD8]">
                  {filteredPresses.map((press) => (
                    <motion.article
                      key={press.id}
                      layout
                      initial={{ opacity: 0, y: 6 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{ duration: 0.25, ease: EASE_SWISS }}
                      className="grid grid-cols-1 lg:grid-cols-12 gap-3 lg:gap-6 px-5 py-5 sm:px-6 lg:py-6 items-start lg:items-center"
                    >
                      <div className="lg:col-span-3 min-w-0">
                        <p
                          className="text-[10px] tabular-nums uppercase tracking-[0.14em] text-[#555552]"
                          style={{ fontFamily: 'var(--font-mono), monospace' }}
                        >
                          {press.code} · {press.formatLabel}
                        </p>
                        <h3
                          className="mt-1 text-[1.35rem] font-medium leading-[1.15] text-[#121212]"
                          style={{
                            fontFamily: 'var(--font-newsreader), Georgia, serif',
                          }}
                        >
                          {press.name}
                        </h3>
                      </div>

                      <div className="lg:col-span-2 min-w-0">
                        <p className="text-[13.5px] font-medium text-[#121212]">
                          {press.city}
                        </p>
                        <p
                          className="text-[10.5px] uppercase tracking-[0.1em] text-[#555552]"
                          style={{ fontFamily: 'var(--font-mono), monospace' }}
                        >
                          {press.country}
                        </p>
                      </div>

                      <div className="lg:col-span-5 min-w-0">
                        <p className="text-[13.5px] leading-[1.58] text-[#555552]">
                          {press.focus}
                        </p>
                      </div>

                      <div className="lg:col-span-2 flex lg:flex-col items-baseline lg:items-end justify-between gap-1 pt-2 lg:pt-0 border-t border-[#DCDCD8] lg:border-t-0">
                        <span
                          className="text-[1.45rem] font-medium tabular-nums leading-none text-[#121212]"
                          style={{
                            fontFamily: 'var(--font-newsreader), Georgia, serif',
                          }}
                        >
                          {String(press.titlesInStock).padStart(2, '0')}
                        </span>
                        <span
                          className="text-[10px] uppercase tracking-[0.12em] text-[#555552]"
                          style={{ fontFamily: 'var(--font-mono), monospace' }}
                        >
                          títulos en sala
                        </span>
                      </div>
                    </motion.article>
                  ))}
                </div>
              </div>

              {/* Companion 3-col Print Gallery archival strip */}
              <div className="mt-8 grid grid-cols-1 md:grid-cols-3 border border-[#DCDCD8] bg-[#FFFFFF] divide-y md:divide-y-0 md:divide-x divide-[#DCDCD8]">
                {GALLERY_FORMATS.map((item) => (
                  <div
                    key={item.code}
                    className="flex flex-col justify-between gap-5 p-6 sm:p-7 min-w-0"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="text-[10px] uppercase tracking-[0.14em] text-[#555552]"
                          style={{ fontFamily: 'var(--font-mono), monospace' }}
                        >
                          {item.code} · {item.technique}
                        </span>
                        <span
                          aria-hidden="true"
                          className="h-1.5 w-1.5 shrink-0 bg-[#B91C1C]"
                        />
                      </div>
                      <h3
                        className="mt-3 text-[1.4rem] font-medium leading-[1.15] text-[#121212]"
                        style={{
                          fontFamily: 'var(--font-newsreader), Georgia, serif',
                        }}
                      >
                        {item.title}
                      </h3>
                      <p className="mt-2 text-[13.5px] leading-[1.58] text-[#555552]">
                        {item.description}
                      </p>
                    </div>

                    <div className="flex items-baseline justify-between gap-3 border-t border-[#DCDCD8] pt-3.5">
                      <span
                        className="text-[10px] uppercase tracking-[0.1em] text-[#555552]"
                        style={{ fontFamily: 'var(--font-mono), monospace' }}
                      >
                        {item.editionNote}
                      </span>
                      <span
                        className="text-[14px] font-medium tabular-nums text-[#121212] shrink-0"
                        style={{
                          fontFamily: 'var(--font-newsreader), Georgia, serif',
                        }}
                      >
                        {item.priceRange}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <p
                  className="text-[10.5px] uppercase tracking-[0.12em] text-[#555552]"
                  style={{ fontFamily: 'var(--font-mono), monospace' }}
                >
                  Consignaciones mensuales: consignaciones@larebelde.pe
                </p>
                <a
                  href="#agenda"
                  className="inline-flex items-center gap-1.5 border-b border-[#121212] pb-0.5 text-[11px] uppercase tracking-[0.12em] text-[#121212] hover:border-[#B91C1C] hover:text-[#B91C1C] transition-colors"
                >
                  Ver inauguración de grabado en agenda
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </section>

          {/* Section 04: Mathematical Swiss Agenda Timetable, FAQ & Special Order */}
          <section
            id="agenda"
            className="scroll-mt-16 border-b border-[#DCDCD8] bg-[#F8F8F6] py-16 sm:py-20 lg:py-24"
          >
            <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pb-8 border-b border-[#DCDCD8] items-end">
                <div className="lg:col-span-5">
                  <div className="flex items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className="h-[1px] w-5 bg-[#B91C1C]"
                    />
                    <span
                      className="text-[10.5px] uppercase tracking-[0.16em] text-[#555552]"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      04 · Agenda
                    </span>
                  </div>
                  <h2
                    className="mt-3 text-[2rem] sm:text-[2.65rem] font-medium leading-[1.02] tracking-[-0.03em] text-[#121212]"
                    style={{ fontFamily: 'var(--font-space), sans-serif' }}
                  >
                    Agenda cultural y clubes
                  </h2>
                </div>

                <div className="lg:col-span-7 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
                  <p className="text-[14.5px] leading-[1.6] text-[#555552]">
                    Ingreso libre en la casona de Barranco hasta completar el
                    aforo de cada sala.
                  </p>
                  {rsvpIds.length > 0 && (
                    <p
                      className="inline-flex items-center gap-2 shrink-0 text-[10.5px] uppercase tracking-[0.14em] text-[#121212]"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 bg-[#B91C1C]"
                      />
                      {rsvpIds.length}{' '}
                      {rsvpIds.length === 1
                        ? 'asistencia confirmada'
                        : 'asistencias confirmadas'}
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-8 border border-[#DCDCD8] bg-[#FFFFFF]">
                {/* Desktop table header */}
                <div
                  className="hidden lg:grid lg:grid-cols-12 gap-6 border-b border-[#121212] bg-[#F8F8F6] px-6 py-3 text-[10px] uppercase tracking-[0.15em] text-[#555552]"
                  style={{ fontFamily: 'var(--font-mono), monospace' }}
                >
                  <div className="lg:col-span-2">Fecha</div>
                  <div className="lg:col-span-5">Actividad &amp; Hora</div>
                  <div className="lg:col-span-3">Sala &amp; Cupos</div>
                  <div className="lg:col-span-2 text-right">Asistencia</div>
                </div>

                <div className="divide-y divide-[#DCDCD8]">
                  {CULTURAL_EVENTS.map((event) => {
                    const isBooked = rsvpIds.includes(event.id);
                    const bookedCount = event.baseBooked + (isBooked ? 1 : 0);
                    const seatsLeft = event.capacity - bookedCount;
                    const fillPct = Math.min(
                      100,
                      Math.round((bookedCount / event.capacity) * 100)
                    );

                    return (
                      <motion.article
                        key={event.id}
                        initial={{ opacity: 0, y: 8 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.15 }}
                        transition={{ duration: 0.28, ease: EASE_SWISS }}
                        className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 px-5 py-6 sm:px-6 lg:py-7 items-start lg:items-center"
                      >
                        {/* Fecha */}
                        <div className="lg:col-span-2 flex lg:flex-col items-baseline lg:items-start justify-between lg:justify-center gap-1.5">
                          <div className="flex items-baseline gap-2">
                            <span
                              className="text-[2rem] font-medium leading-none tabular-nums text-[#121212]"
                              style={{
                                fontFamily: 'var(--font-space), sans-serif',
                              }}
                            >
                              {event.dayShort}
                            </span>
                            <span
                              className="text-[11px] uppercase tracking-[0.16em] text-[#555552]"
                              style={{
                                fontFamily: 'var(--font-mono), monospace',
                              }}
                            >
                              {event.monthShort}
                            </span>
                          </div>
                          <p
                            className="text-[10.5px] uppercase tracking-[0.1em] text-[#555552]"
                            style={{
                              fontFamily: 'var(--font-mono), monospace',
                            }}
                          >
                            {event.weekday} · {event.code}
                          </p>
                        </div>

                        {/* Actividad & Hora */}
                        <div className="lg:col-span-5 min-w-0">
                          <p
                            className="text-[10.5px] uppercase tracking-[0.14em] text-[#555552]"
                            style={{
                              fontFamily: 'var(--font-mono), monospace',
                            }}
                          >
                            {event.time} h · {event.kind}
                          </p>
                          <h3
                            className="mt-1.5 text-[1.35rem] sm:text-[1.45rem] font-medium leading-[1.18] text-[#121212]"
                            style={{
                              fontFamily:
                                'var(--font-newsreader), Georgia, serif',
                            }}
                          >
                            {event.title}
                          </h3>
                          <p className="mt-1.5 text-[13.5px] leading-[1.58] text-[#555552]">
                            {event.description}
                          </p>
                          <p
                            className="mt-1.5 italic text-[13.5px] text-[#121212]"
                            style={{
                              fontFamily:
                                'var(--font-newsreader), Georgia, serif',
                            }}
                          >
                            {event.host}
                          </p>
                        </div>

                        {/* Sala & Cupos */}
                        <div className="lg:col-span-3 space-y-2">
                          <div className="flex items-baseline justify-between gap-2">
                            <span className="text-[13px] font-medium text-[#121212]">
                              {event.room}
                            </span>
                            <span
                              className="text-[10.5px] tabular-nums text-[#555552]"
                              style={{
                                fontFamily: 'var(--font-mono), monospace',
                              }}
                            >
                              {bookedCount}/{event.capacity}
                            </span>
                          </div>
                          <div className="h-[2px] w-full bg-[#DCDCD8]">
                            <div
                              className={`h-full transition-all duration-300 ${
                                isBooked ? 'bg-[#B91C1C]' : 'bg-[#121212]'
                              }`}
                              style={{ width: `${fillPct}%` }}
                            />
                          </div>
                          <p
                            className="text-[10.5px] text-[#555552] tabular-nums"
                            style={{
                              fontFamily: 'var(--font-mono), monospace',
                            }}
                          >
                            {seatsLeft}{' '}
                            {seatsLeft === 1
                              ? 'cupo disponible'
                              : 'cupos disponibles'}
                          </p>
                        </div>

                        {/* Asistencia */}
                        <div className="lg:col-span-2 flex lg:justify-end">
                          <button
                            type="button"
                            onClick={() => toggleRsvp(event.id)}
                            aria-pressed={isBooked}
                            className={`w-full lg:w-auto inline-flex items-center justify-center gap-1.5 border px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.12em] transition-colors rounded-none cursor-pointer whitespace-nowrap ${
                              isBooked
                                ? 'border-[#121212] bg-[#121212] text-[#FFFFFF] hover:bg-[#2E2E2C]'
                                : 'border-[#121212] bg-[#FFFFFF] text-[#121212] hover:bg-[#121212] hover:text-[#FFFFFF]'
                            }`}
                          >
                            {isBooked ? (
                              <>
                                <Check className="h-3.5 w-3.5 shrink-0" />
                                Confirmada
                              </>
                            ) : (
                              'Confirmar'
                            )}
                          </button>
                        </div>
                      </motion.article>
                    );
                  })}
                </div>
              </div>

              {/* Expandable FAQ + Special Book-Order Request Form */}
              <div className="mt-14 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
                {/* FAQ Accordion */}
                <div className="lg:col-span-7 min-w-0">
                  <div className="flex items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className="h-[1px] w-5 bg-[#B91C1C]"
                    />
                    <span
                      className="text-[10.5px] uppercase tracking-[0.16em] text-[#555552]"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      Consultas frecuentes
                    </span>
                  </div>
                  <h3
                    className="mt-2.5 text-[1.65rem] sm:text-[1.95rem] font-medium leading-[1.08] tracking-[-0.025em] text-[#121212]"
                    style={{ fontFamily: 'var(--font-space), sans-serif' }}
                  >
                    Preguntas de sala y recojo
                  </h3>

                  <div className="mt-6 border-t border-b border-[#DCDCD8] divide-y divide-[#DCDCD8]">
                    {FAQ_ITEMS.map((item) => {
                      const isOpen = openFaqId === item.id;
                      const panelId = `${item.id}-panel`;
                      return (
                        <div key={item.id} className="bg-[#FFFFFF]">
                          <button
                            type="button"
                            onClick={() =>
                              setOpenFaqId((prev) =>
                                prev === item.id ? null : item.id
                              )
                            }
                            aria-expanded={isOpen}
                            aria-controls={panelId}
                            className="flex w-full items-start justify-between gap-4 px-5 py-5 text-left transition-colors hover:bg-[#F8F8F6] cursor-pointer"
                          >
                            <span className="flex items-baseline gap-3 min-w-0">
                              <span
                                className={`text-[10px] tabular-nums shrink-0 ${
                                  isOpen ? 'text-[#B91C1C]' : 'text-[#555552]'
                                }`}
                                style={{
                                  fontFamily: 'var(--font-mono), monospace',
                                }}
                              >
                                {item.index}
                              </span>
                              <span
                                className="text-[1.15rem] font-medium leading-[1.28] text-[#121212]"
                                style={{
                                  fontFamily:
                                    'var(--font-newsreader), Georgia, serif',
                                }}
                              >
                                {item.question}
                              </span>
                            </span>
                            <span className="mt-1 shrink-0 text-[#121212]">
                              {isOpen ? (
                                <Minus className="h-4 w-4" aria-hidden="true" />
                              ) : (
                                <Plus className="h-4 w-4" aria-hidden="true" />
                              )}
                            </span>
                          </button>

                          <AnimatePresence initial={false}>
                            {isOpen && (
                              <motion.div
                                id={panelId}
                                role="region"
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.24, ease: EASE_SWISS }}
                                className="overflow-hidden"
                              >
                                <p className="border-t border-[#DCDCD8] bg-[#F8F8F6] px-5 py-4 pl-12 text-[14px] leading-[1.64] text-[#555552]">
                                  {item.answer}
                                </p>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Special Book-Order Request Form */}
                <div className="lg:col-span-5 border border-[#DCDCD8] bg-[#FFFFFF] p-6 sm:p-8 min-w-0">
                  <div className="flex items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className="h-[1px] w-5 bg-[#B91C1C]"
                    />
                    <span
                      className="text-[10.5px] uppercase tracking-[0.16em] text-[#555552]"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      Encargo de catálogo
                    </span>
                  </div>
                  <h3
                    className="mt-2.5 text-[1.65rem] font-medium leading-[1.12] text-[#121212]"
                    style={{
                      fontFamily: 'var(--font-newsreader), Georgia, serif',
                    }}
                  >
                    ¿Buscas un título agotado?
                  </h3>
                  <p className="mt-2 text-[13.5px] leading-[1.6] text-[#555552]">
                    Dinos qué edición o sello quieres rastrear en Perú o
                    Latinoamérica. Te respondemos desde mostrador en 48 horas
                    hábiles.
                  </p>

                  {requestReceipt ? (
                    <div className="mt-6 border border-[#DCDCD8] border-l-2 border-l-[#B91C1C] bg-[#F8F8F6] p-5">
                      <p
                        className="text-[10px] uppercase tracking-[0.14em] text-[#555552] tabular-nums"
                        style={{ fontFamily: 'var(--font-mono), monospace' }}
                      >
                        Folio {requestReceipt.folio} · Recibido (demo)
                      </p>
                      <p className="mt-2 flex items-start gap-2 text-[14px] font-medium text-[#121212]">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#B91C1C]" />
                        <span>
                          Anotamos la búsqueda de “{requestReceipt.title}”.
                        </span>
                      </p>
                      <p className="mt-2 text-[13px] leading-[1.6] text-[#555552]">
                        Te escribiremos a{' '}
                        <span className="text-[#121212]">
                          {requestReceipt.email}
                        </span>{' '}
                        apenas confirmemos disponibilidad con nuestros sellos y
                        librerías aliadas.
                      </p>
                      <button
                        type="button"
                        onClick={() => setRequestReceipt(null)}
                        className="mt-5 border-b border-[#121212] pb-0.5 text-[11px] uppercase tracking-[0.12em] text-[#121212] hover:border-[#B91C1C] hover:text-[#B91C1C] transition-colors cursor-pointer"
                      >
                        Registrar otro encargo
                      </button>
                    </div>
                  ) : (
                    <form
                      onSubmit={handleSpecialRequestSubmit}
                      noValidate
                      className="mt-6 space-y-5"
                    >
                      <div>
                        <label
                          htmlFor="request-title"
                          className="block text-[10px] uppercase tracking-[0.14em] text-[#555552]"
                          style={{ fontFamily: 'var(--font-mono), monospace' }}
                        >
                          Título o tema *
                        </label>
                        <input
                          id="request-title"
                          type="text"
                          required
                          value={requestTitle}
                          onChange={(event) => {
                            setRequestTitle(event.target.value);
                            if (requestError) setRequestError('');
                          }}
                          placeholder="Ej. Poemas humanos (ed. anotada)"
                          className="mt-1.5 w-full border-0 border-b border-[#121212] bg-transparent py-2 text-[13.5px] text-[#121212] placeholder:text-[#555552] rounded-none focus:outline-none focus:border-[#B91C1C]"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="request-author"
                          className="block text-[10px] uppercase tracking-[0.14em] text-[#555552]"
                          style={{ fontFamily: 'var(--font-mono), monospace' }}
                        >
                          Autor o sello editorial
                        </label>
                        <input
                          id="request-author"
                          type="text"
                          value={requestAuthor}
                          onChange={(event) =>
                            setRequestAuthor(event.target.value)
                          }
                          placeholder="Opcional"
                          className="mt-1.5 w-full border-0 border-b border-[#DCDCD8] bg-transparent py-2 text-[13.5px] text-[#121212] placeholder:text-[#555552] rounded-none focus:outline-none focus:border-[#121212]"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="request-email"
                          className="block text-[10px] uppercase tracking-[0.14em] text-[#555552]"
                          style={{ fontFamily: 'var(--font-mono), monospace' }}
                        >
                          Correo de contacto *
                        </label>
                        <input
                          id="request-email"
                          type="email"
                          required
                          value={requestEmail}
                          onChange={(event) => {
                            setRequestEmail(event.target.value);
                            if (requestError) setRequestError('');
                          }}
                          placeholder="lector@correo.pe"
                          className="mt-1.5 w-full border-0 border-b border-[#121212] bg-transparent py-2 text-[13.5px] text-[#121212] placeholder:text-[#555552] rounded-none focus:outline-none focus:border-[#B91C1C]"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="request-notes"
                          className="block text-[10px] uppercase tracking-[0.14em] text-[#555552]"
                          style={{ fontFamily: 'var(--font-mono), monospace' }}
                        >
                          Notas de edición
                        </label>
                        <textarea
                          id="request-notes"
                          rows={2}
                          value={requestNotes}
                          onChange={(event) =>
                            setRequestNotes(event.target.value)
                          }
                          placeholder="Tapa dura, traducción específica o regalo..."
                          className="mt-1.5 w-full resize-none border-0 border-b border-[#DCDCD8] bg-transparent py-2 text-[13.5px] text-[#121212] placeholder:text-[#555552] rounded-none focus:outline-none focus:border-[#121212]"
                        />
                      </div>

                      {requestError && (
                        <p
                          role="alert"
                          className="text-[11px] uppercase tracking-[0.1em] text-[#B91C1C]"
                          style={{ fontFamily: 'var(--font-mono), monospace' }}
                        >
                          {requestError}
                        </p>
                      )}

                      <button
                        type="submit"
                        className="w-full bg-[#121212] px-5 py-3.5 text-[11.5px] font-medium uppercase tracking-[0.12em] text-[#FFFFFF] transition-colors hover:bg-[#2E2E2C] rounded-none cursor-pointer"
                      >
                        Enviar encargo a mostrador
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* Section 05: Visit the Casona */}
          <section
            id="visita"
            className="scroll-mt-16 bg-[#F8F8F6] py-16 sm:py-20 lg:py-24"
          >
            <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pb-8 border-b border-[#DCDCD8] items-end">
                <div className="lg:col-span-5">
                  <div className="flex items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className="h-[1px] w-5 bg-[#B91C1C]"
                    />
                    <span
                      className="text-[10.5px] uppercase tracking-[0.16em] text-[#555552]"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      05 · Visita
                    </span>
                  </div>
                  <h2
                    className="mt-3 text-[2rem] sm:text-[2.65rem] font-medium leading-[1.02] tracking-[-0.03em] text-[#121212]"
                    style={{ fontFamily: 'var(--font-space), sans-serif' }}
                  >
                    Visita la casona
                  </h2>
                </div>
                <div className="lg:col-span-7">
                  <p className="max-w-[56ch] text-[14.5px] leading-[1.6] text-[#555552]">
                    Estamos en Jr. Batalla de Junín 260, Barranco, a media
                    cuadra del Puente de los Suspiros. Pasa sin prisa a hojear,
                    recoger apartados o conversar sobre tu próxima lectura.
                  </p>
                </div>
              </div>

              <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 border border-[#DCDCD8] bg-[#FFFFFF] divide-y lg:divide-y-0 lg:divide-x divide-[#DCDCD8]">
                {/* Col 1: Directions from Puente de los Suspiros */}
                <div className="flex flex-col justify-between gap-6 p-6 sm:p-8 min-w-0">
                  <div>
                    <p
                      className="text-[10px] uppercase tracking-[0.16em] text-[#555552]"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      01 · Cómo llegar
                    </p>
                    <h3
                      className="mt-2.5 text-[1.45rem] font-medium leading-[1.15] text-[#121212]"
                      style={{
                        fontFamily: 'var(--font-newsreader), Georgia, serif',
                      }}
                    >
                      Desde el Puente de los Suspiros
                    </h3>

                    <ol className="mt-5 divide-y divide-[#DCDCD8] border-y border-[#DCDCD8]">
                      {VISIT_DIRECTIONS.map((item) => (
                        <li
                          key={item.step}
                          className="flex items-baseline gap-3 py-3.5 text-[13.5px] leading-[1.58] text-[#555552]"
                        >
                          <span
                            className="text-[10px] tabular-nums text-[#B91C1C] shrink-0"
                            style={{
                              fontFamily: 'var(--font-mono), monospace',
                            }}
                          >
                            {item.step}
                          </span>
                          <span>{item.text}</span>
                        </li>
                      ))}
                    </ol>
                  </div>

                  <div className="space-y-1.5">
                    <p
                      className="text-[10px] uppercase tracking-[0.14em] text-[#555552]"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      Transporte y bicicleta
                    </p>
                    <p className="text-[13px] leading-[1.55] text-[#121212]">
                      Metropolitano Estación Bulevar · 6 min a pie.
                    </p>
                    <p className="text-[13px] leading-[1.55] text-[#555552]">
                      Contamos con ganchos interiores para bicicleta en el
                      patio.
                    </p>
                  </div>
                </div>

                {/* Col 2: Hours ledger & pickup info */}
                <div className="flex flex-col justify-between gap-6 p-6 sm:p-8 min-w-0">
                  <div>
                    <p
                      className="text-[10px] uppercase tracking-[0.16em] text-[#555552]"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      02 · Horario y recojo
                    </p>
                    <h3
                      className="mt-2.5 text-[1.45rem] font-medium leading-[1.15] text-[#121212]"
                      style={{
                        fontFamily: 'var(--font-newsreader), Georgia, serif',
                      }}
                    >
                      Mostrador abierto toda la semana
                    </h3>

                    <dl className="mt-5 divide-y divide-[#DCDCD8] border-y border-[#DCDCD8]">
                      {HOURS_LEDGER.map((row) => (
                        <div
                          key={row.label}
                          className="flex items-baseline justify-between gap-4 py-3 text-[13px]"
                        >
                          <dt className="text-[#555552]">{row.label}</dt>
                          <dd
                            className="text-[11px] tabular-nums text-[#121212] text-right shrink-0"
                            style={{
                              fontFamily: 'var(--font-mono), monospace',
                            }}
                          >
                            {row.value}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>

                  <button
                    type="button"
                    onClick={() => setListDrawerOpen(true)}
                    className="inline-flex w-full items-center justify-center gap-2 border border-[#121212] bg-[#FFFFFF] px-5 py-3 text-[11px] font-medium uppercase tracking-[0.12em] text-[#121212] transition-colors hover:bg-[#121212] hover:text-[#FFFFFF] rounded-none cursor-pointer"
                  >
                    <Bookmark className="h-3.5 w-3.5 shrink-0" />
                    Ver lista de recojo ({reservedIds.length})
                  </button>
                </div>

                {/* Col 3: Reading room rules & direct contact */}
                <div className="flex flex-col justify-between gap-6 p-6 sm:p-8 min-w-0">
                  <div>
                    <p
                      className="text-[10px] uppercase tracking-[0.16em] text-[#555552]"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      03 · Sala de lectura y contacto
                    </p>
                    <h3
                      className="mt-2.5 text-[1.45rem] font-medium leading-[1.15] text-[#121212]"
                      style={{
                        fontFamily: 'var(--font-newsreader), Georgia, serif',
                      }}
                    >
                      Normas de convivencia
                    </h3>

                    <ul className="mt-5 space-y-2.5 border-t border-[#DCDCD8] pt-4 text-[13.5px] leading-[1.58] text-[#555552]">
                      {ROOM_RULES.map((rule) => (
                        <li key={rule} className="flex items-start gap-2.5">
                          <span
                            aria-hidden="true"
                            className="mt-2 h-1 w-1 shrink-0 bg-[#B91C1C]"
                          />
                          <span>{rule}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-2 border-t border-[#DCDCD8] pt-4">
                    <p
                      className="text-[10px] uppercase tracking-[0.14em] text-[#555552]"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      Consultas y consignaciones
                    </p>
                    <p className="text-[13.5px] font-medium text-[#121212]">
                      hola@larebelde.pe
                    </p>
                    <p
                      className="text-[11px] tabular-nums text-[#555552]"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      +51 1 247 0814 · Barranco, Lima
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </main>

        {/* Ruled Swiss colophon footer with generous bottom clearance for ShowcaseFloatingBar */}
        <footer
          id="libreria"
          className="scroll-mt-16 border-t border-[#DCDCD8] bg-[#F8F8F6] pt-14 pb-24"
        >
          <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
            <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
              <div className="md:col-span-5">
                <p className="inline-flex items-center gap-2.5 text-[13px] font-semibold uppercase tracking-[0.2em] text-[#121212]">
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 bg-[#B91C1C]"
                  />
                  LA REBELDE
                </p>
                <p className="mt-4 max-w-[40ch] text-[13.5px] leading-[1.68] text-[#555552]">
                  Librería independiente y galería gráfica en Barranco. Catálogo
                  curado con énfasis en literatura escrita por mujeres, poesía,
                  ensayo y sellos latinoamericanos.
                </p>
              </div>

              <div className="md:col-span-4 space-y-5">
                <div>
                  <p
                    className="text-[10px] uppercase tracking-[0.15em] text-[#555552]"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    Dirección
                  </p>
                  <p className="mt-1.5 text-[14px] font-medium text-[#121212]">
                    Jr. Batalla de Junín 260, Barranco
                  </p>
                  <p className="text-[13px] text-[#555552]">
                    A pasos del Puente de los Suspiros, Lima
                  </p>
                </div>

                <div>
                  <p
                    className="text-[10px] uppercase tracking-[0.15em] text-[#555552]"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    Horario
                  </p>
                  <p className="mt-1.5 text-[14px] font-medium text-[#121212]">
                    Lun–Sáb 10:00–19:00 · Dom 12:00–19:00
                  </p>
                  <p className="text-[13px] text-[#555552]">
                    Sala de lectura y galería de ingreso libre
                  </p>
                </div>
              </div>

              <div className="md:col-span-3 flex flex-col justify-between gap-6">
                <div>
                  <p
                    className="text-[10px] uppercase tracking-[0.15em] text-[#555552]"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    Índice
                  </p>
                  <ul className="mt-3 space-y-2 text-[13px]">
                    {NAV_ITEMS.map((item) => (
                      <li key={item.id}>
                        <a
                          href={item.href}
                          className="inline-flex items-baseline gap-2 text-[#121212] hover:text-[#B91C1C] transition-colors"
                        >
                          <span
                            className="text-[10px] tabular-nums text-[#555552]"
                            style={{ fontFamily: 'var(--font-mono), monospace' }}
                          >
                            {item.index}
                          </span>
                          <span>{item.label}</span>
                        </a>
                      </li>
                    ))}
                    <li className="pt-1">
                      <button
                        type="button"
                        onClick={() => setListDrawerOpen(true)}
                        className="border-b border-[#121212] pb-0.5 text-[#121212] hover:border-[#B91C1C] hover:text-[#B91C1C] transition-colors cursor-pointer"
                      >
                        Lista de lectura ({reservedIds.length})
                      </button>
                    </li>
                  </ul>
                </div>

                <p
                  className="text-[10.5px] uppercase tracking-[0.12em] text-[#555552] tabular-nums"
                  style={{ fontFamily: 'var(--font-mono), monospace' }}
                >
                  En agenda: {rsvpIds.length}{' '}
                  {rsvpIds.length === 1 ? 'confirmado' : 'confirmados'}
                </p>
              </div>
            </div>

            <div className="mt-12 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-t border-[#DCDCD8] pt-5">
              <p
                className="italic text-[14px] text-[#555552]"
                style={{ fontFamily: 'var(--font-newsreader), Georgia, serif' }}
              >
                Concepto de rediseño funcional — Caso de estudio de portafolio
              </p>
              <p
                className="text-[10px] uppercase tracking-[0.16em] text-[#555552]"
                style={{ fontFamily: 'var(--font-mono), monospace' }}
              >
                La Rebelde · Barranco · Lima · Ed. 14
              </p>
            </div>
          </div>
        </footer>

        {/* Minimal flat Reading List slide-over drawer */}
        <AnimatePresence>
          {listDrawerOpen && (
            <div
              className="fixed inset-0 z-50 flex justify-end"
              role="dialog"
              aria-modal="true"
              aria-label="Lista de libros apartados"
            >
              <motion.button
                type="button"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="flex-1 bg-[#121212]/35 cursor-default"
                aria-label="Cerrar panel de lista de lectura"
                onClick={() => setListDrawerOpen(false)}
              />
              <motion.aside
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ duration: 0.28, ease: EASE_SWISS }}
                className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[#DCDCD8] bg-[#FFFFFF] text-[#121212]"
              >
                <div className="flex items-start justify-between border-b border-[#DCDCD8] px-6 py-5">
                  <div>
                    <p
                      className="flex items-center gap-2 text-[10px] uppercase tracking-[0.16em] text-[#555552]"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 bg-[#B91C1C]"
                      />
                      Mostrador de Barranco
                    </p>
                    <h2
                      className="mt-1.5 text-[1.6rem] font-medium leading-none text-[#121212]"
                      style={{
                        fontFamily: 'var(--font-newsreader), Georgia, serif',
                      }}
                    >
                      Lista de lectura
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setListDrawerOpen(false)}
                    aria-label="Cerrar lista de lectura"
                    className="flex h-8 w-8 items-center justify-center border border-[#DCDCD8] bg-[#FFFFFF] text-[#121212] hover:border-[#121212] rounded-none transition-colors cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto px-6 py-5">
                  {reservedBooks.length === 0 ? (
                    <div className="border border-[#DCDCD8] bg-[#F8F8F6] px-6 py-10 text-center">
                      <p
                        className="italic text-[1.2rem] text-[#121212]"
                        style={{
                          fontFamily: 'var(--font-newsreader), Georgia, serif',
                        }}
                      >
                        Aún no has apartado ningún título.
                      </p>
                      <p className="mt-2 text-[13px] text-[#555552]">
                        Usa “Apartar” en el catálogo o “Agregar a lista” en el
                        recomendador.
                      </p>
                    </div>
                  ) : (
                    <ul className="divide-y divide-[#DCDCD8]">
                      {reservedBooks.map((book) => (
                        <li
                          key={book.id}
                          className="flex items-start justify-between gap-4 py-4"
                        >
                          <div className="min-w-0">
                            <p
                              className="text-[10px] tabular-nums uppercase tracking-[0.12em] text-[#555552]"
                              style={{
                                fontFamily: 'var(--font-mono), monospace',
                              }}
                            >
                              {book.isbn} · {book.pages} p.
                            </p>
                            <p
                              className="mt-1 text-[1.2rem] font-medium leading-snug text-[#121212]"
                              style={{
                                fontFamily:
                                  'var(--font-newsreader), Georgia, serif',
                              }}
                            >
                              {book.title}
                            </p>
                            <p className="mt-0.5 text-[12.5px] text-[#555552]">
                              {book.author}
                            </p>
                          </div>

                          <div className="flex flex-col items-end gap-2.5 shrink-0">
                            <span
                              className="text-[18px] font-medium tabular-nums text-[#121212]"
                              style={{
                                fontFamily:
                                  'var(--font-newsreader), Georgia, serif',
                              }}
                            >
                              S/ {book.price}
                            </span>
                            <button
                              type="button"
                              onClick={() => toggleReserve(book.id)}
                              aria-label={`Quitar ${book.title} de la lista`}
                              className="inline-flex items-center gap-1 border-b border-[#DCDCD8] pb-0.5 text-[10.5px] uppercase tracking-[0.1em] text-[#555552] hover:border-[#B91C1C] hover:text-[#B91C1C] transition-colors cursor-pointer"
                            >
                              <Trash2 className="h-3 w-3" />
                              Quitar
                            </button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="border-t border-[#DCDCD8] bg-[#F8F8F6] px-6 py-5">
                  <div className="flex items-baseline justify-between">
                    <span
                      className="text-[10.5px] uppercase tracking-[0.15em] text-[#555552]"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      Subtotal estimado
                    </span>
                    <span
                      className="text-[26px] font-medium tabular-nums leading-none text-[#121212]"
                      style={{
                        fontFamily: 'var(--font-newsreader), Georgia, serif',
                      }}
                    >
                      S/ {reservedTotal}
                    </span>
                  </div>

                  {orderSubmitted ? (
                    <div className="mt-4 border border-[#DCDCD8] border-l-2 border-l-[#B91C1C] bg-[#FFFFFF] p-4 text-[12.5px] leading-relaxed text-[#121212]">
                      <p className="font-medium flex items-center gap-1.5 text-[#121212]">
                        <Check className="h-3.5 w-3.5 text-[#B91C1C] shrink-0" />
                        Apartado registrado para recojo (demo)
                      </p>
                      <p className="mt-1 text-[#555552]">
                        Los ejemplares quedan separados en Jr. Batalla de Junín
                        260, Barranco. Se pagan únicamente al recogerlos en
                        tienda.
                      </p>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={reservedBooks.length === 0}
                      onClick={() => setOrderSubmitted(true)}
                      className="mt-4 w-full bg-[#121212] px-4 py-3.5 text-[11.5px] font-medium uppercase tracking-[0.12em] text-[#FFFFFF] transition-colors hover:bg-[#2E2E2C] disabled:opacity-35 disabled:cursor-not-allowed rounded-none cursor-pointer"
                    >
                      Separar para recojo en Barranco
                    </button>
                  )}

                  <p className="mt-2.5 text-[11px] text-[#555552] text-center">
                    Sin pago anticipado · Lun–Sáb 10:00–19:00 · Dom 12:00–19:00
                  </p>
                </div>
              </motion.aside>
            </div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}

export default LaRebeldeBookstoreSite;
