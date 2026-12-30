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
  Search,
  Trash2,
  X,
} from 'lucide-react';

type BookCategory = 'Poesía' | 'Narrativa' | 'Ensayo' | 'Editorial Indie';
type CatalogFilter = 'Todos' | BookCategory;
type ReadingMood =
  | 'Nostalgia limeña'
  | 'Lucidez crítica'
  | 'Asombro poético'
  | 'Ritmo nocturno';
type ReadingLength = 'Breve <150 págs' | 'Media' | 'Larga';
type ReadingFormat = 'Lectura lenta' | 'Para regalar';
type SectionId = 'inicio' | 'catalogo' | 'recomendador' | 'agenda';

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
  { id: 'agenda', href: '#agenda', index: '03', label: 'Agenda' },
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
  const [reservedIds, setReservedIds] = useState<string[]>(['canto-villano']);
  const [rsvpIds, setRsvpIds] = useState<string[]>([]);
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
      'agenda',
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
            <div className="col-span-6 lg:col-span-3 flex items-center min-w-0">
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
              className="hidden lg:flex lg:col-span-6 items-center justify-center gap-8"
            >
              {NAV_ITEMS.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <a
                    key={item.id}
                    href={item.href}
                    onClick={() => setActiveSection(item.id)}
                    className={`relative inline-flex items-baseline gap-1.5 py-1 text-[12px] uppercase tracking-[0.12em] transition-colors whitespace-nowrap ${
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
            <div className="col-span-6 lg:col-span-3 flex items-center justify-end gap-2">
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
          {/* Hero: 12-column asymmetric Swiss archival print spread */}
          <section
            id="inicio"
            className="scroll-mt-16 border-b border-[#DCDCD8] bg-[#F8F8F6]"
          >
            <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
              <div className="grid grid-cols-1 lg:grid-cols-12 lg:divide-x lg:divide-[#DCDCD8]">
                {/* Left 7 cols: Flush-left typographic statement */}
                <div className="lg:col-span-7 flex flex-col justify-between py-12 sm:py-16 lg:py-20 lg:pr-12 min-w-0">
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.42, ease: EASE_SWISS }}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        aria-hidden="true"
                        className="h-[1px] w-7 shrink-0 bg-[#B91C1C]"
                      />
                      <p
                        className="text-[10.5px] uppercase tracking-[0.16em] text-[#555552]"
                        style={{ fontFamily: 'var(--font-mono), monospace' }}
                      >
                        JR. BATALLA DE JUNÍN 260 · BARRANCO
                      </p>
                    </div>

                    <h1
                      className="mt-8 text-[clamp(2.55rem,5.7vw,4.95rem)] font-medium leading-[0.96] tracking-[-0.035em] text-[#121212] text-left"
                      style={{ fontFamily: 'var(--font-space), sans-serif' }}
                    >
                      Libros elegidos por personas.
                    </h1>

                    <p className="mt-7 max-w-[56ch] text-[15.5px] sm:text-[17px] leading-[1.62] text-[#555552]">
                      Reunimos literatura escrita por mujeres, poesía, ensayo y
                      sellos independientes latinoamericanos cerca del Puente de
                      los Suspiros. Cada título llega a mesa tras una lectura
                      real, nunca por algoritmo.
                    </p>

                    <div className="mt-9 flex flex-col sm:flex-row gap-3">
                      <a
                        href="#catalogo"
                        className="inline-flex items-center justify-center gap-2.5 bg-[#121212] px-6 py-3.5 text-[12px] font-medium uppercase tracking-[0.12em] text-[#FFFFFF] transition-colors hover:bg-[#2E2E2C] rounded-none whitespace-nowrap"
                      >
                        Explorar catálogo
                        <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                      </a>
                      <a
                        href="#recomendador"
                        className="inline-flex items-center justify-center gap-2 border border-[#121212] bg-transparent px-6 py-3.5 text-[12px] font-medium uppercase tracking-[0.12em] text-[#121212] transition-colors hover:bg-[#FFFFFF] rounded-none whitespace-nowrap"
                      >
                        Recomendador
                      </a>
                    </div>
                  </motion.div>

                  {/* Quiet 3-column archival ledger below hero text */}
                  <dl className="mt-12 lg:mt-16 grid grid-cols-1 sm:grid-cols-3 gap-6 border-t border-[#DCDCD8] pt-6">
                    <div>
                      <dt
                        className="text-[10px] uppercase tracking-[0.15em] text-[#555552]"
                        style={{ fontFamily: 'var(--font-mono), monospace' }}
                      >
                        01 · Curaduría
                      </dt>
                      <dd
                        className="mt-1.5 text-[15.5px] leading-snug text-[#121212]"
                        style={{
                          fontFamily: 'var(--font-newsreader), Georgia, serif',
                        }}
                      >
                        Narrativa, poesía y ensayo crítico
                      </dd>
                    </div>
                    <div>
                      <dt
                        className="text-[10px] uppercase tracking-[0.15em] text-[#555552]"
                        style={{ fontFamily: 'var(--font-mono), monospace' }}
                      >
                        02 · Fondo
                      </dt>
                      <dd
                        className="mt-1.5 text-[15.5px] leading-snug text-[#121212]"
                        style={{
                          fontFamily: 'var(--font-newsreader), Georgia, serif',
                        }}
                      >
                        Sellos independientes latinoamericanos
                      </dd>
                    </div>
                    <div>
                      <dt
                        className="text-[10px] uppercase tracking-[0.15em] text-[#555552]"
                        style={{ fontFamily: 'var(--font-mono), monospace' }}
                      >
                        03 · Encuentros
                      </dt>
                      <dd
                        className="mt-1.5 text-[15.5px] leading-snug text-[#121212]"
                        style={{
                          fontFamily: 'var(--font-newsreader), Georgia, serif',
                        }}
                      >
                        Lecturas en sala y galería gráfica
                      </dd>
                    </div>
                  </dl>
                </div>

                {/* Right 5 cols: Unobstructed sharp-edged photograph + Swiss caption */}
                <div className="lg:col-span-5 flex flex-col justify-center pb-12 lg:py-20 lg:pl-12 min-w-0">
                  <motion.figure
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.45,
                      delay: 0.06,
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
                        ARCHIVO BARRANCO · 08 TÍTULOS EN MESA · LUN–SÁB 10–19H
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

          {/* Section 03: Mathematical Swiss Agenda Timetable */}
          <section
            id="agenda"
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
                      03 · Agenda
                    </span>
                  </div>
                  <h2
                    className="mt-3 text-[2rem] sm:text-[2.65rem] font-medium leading-[1.02] tracking-[-0.03em] text-[#121212]"
                    style={{ fontFamily: 'var(--font-space), sans-serif' }}
                  >
                    Agenda cultural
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
