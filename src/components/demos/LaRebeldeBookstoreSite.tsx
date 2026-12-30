'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useReducedMotion,
} from 'framer-motion';
import {
  ArrowDownRight,
  ArrowUpRight,
  Bookmark,
  BookmarkCheck,
  Calendar,
  Check,
  Clock,
  MapPin,
  Menu,
  Search,
  Sparkles,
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
  coverBg: string;
  coverInk: string;
  coverAccent: string;
  coverBandInk: string;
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
  id: SectionId;
  href: string;
  index: string;
  label: string;
}

const EASE_PRINT = [0.22, 1, 0.36, 1] as const;

const MARQUEE_ITEMS = [
  'PUENTE DE LOS SUSPIROS',
  'SELLOS INDEPENDIENTES',
  'POESÍA & ENSAYO',
  'CLUBES DE LECTURA',
  'TIRAJES NUMERADOS',
  'BARRANCO · LIMA',
];

const NAV_ITEMS: NavItem[] = [
  { id: 'inicio', href: '#inicio', index: '01', label: 'Portada' },
  { id: 'catalogo', href: '#catalogo', index: '02', label: 'Catálogo' },
  { id: 'recomendador', href: '#recomendador', index: '03', label: 'Recomendador' },
  { id: 'agenda', href: '#agenda', index: '04', label: 'Agenda' },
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
    coverInk: '#0B0B0B',
    coverAccent: '#C81E1E',
    coverBandInk: '#FFFFFF',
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
    coverBg: '#0B0B0B',
    coverInk: '#FFFFFF',
    coverAccent: '#F5E663',
    coverBandInk: '#0B0B0B',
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
    coverBg: '#C81E1E',
    coverInk: '#FFFFFF',
    coverAccent: '#F5E663',
    coverBandInk: '#0B0B0B',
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
    coverBg: '#F5E663',
    coverInk: '#0B0B0B',
    coverAccent: '#C81E1E',
    coverBandInk: '#FFFFFF',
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
    coverBg: '#0B0B0B',
    coverInk: '#F5E663',
    coverAccent: '#C81E1E',
    coverBandInk: '#FFFFFF',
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
    coverInk: '#0B0B0B',
    coverAccent: '#0B0B0B',
    coverBandInk: '#F5E663',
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
    coverBg: '#0B0B0B',
    coverInk: '#FFFFFF',
    coverAccent: '#C81E1E',
    coverBandInk: '#FFFFFF',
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
    coverBg: '#C81E1E',
    coverInk: '#FFFFFF',
    coverAccent: '#0B0B0B',
    coverBandInk: '#FFFFFF',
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
      ? 'w-[126px] h-[182px] p-3.5'
      : 'w-[100px] h-[144px] p-2.5';

  return (
    <div
      className={`relative shrink-0 flex flex-col justify-between overflow-hidden select-none border-2 border-[#0B0B0B] shadow-[4px_4px_0px_#0B0B0B] ${dimensions}`}
      style={{
        backgroundColor: book.coverBg,
        color: book.coverInk,
      }}
      aria-hidden="true"
    >
      {/* Binding crease */}
      <div
        className="pointer-events-none absolute inset-y-0 left-2 w-[2px] opacity-20"
        style={{ backgroundColor: book.coverInk }}
      />

      {book.coverStyle === 'framed' && (
        <div
          className="pointer-events-none absolute inset-2 border-2"
          style={{ borderColor: book.coverAccent }}
        />
      )}

      {book.coverStyle === 'archival' && (
        <div
          className="pointer-events-none absolute -right-4 -top-4 h-12 w-12 rotate-45 border-b-2 border-[#0B0B0B]"
          style={{ backgroundColor: book.coverAccent }}
        />
      )}

      {book.coverStyle === 'band' && (
        <div
          className="pointer-events-none absolute inset-x-0 bottom-6 h-5 border-y border-[#0B0B0B] flex items-center justify-center"
          style={{ backgroundColor: book.coverAccent }}
        >
          <span
            className="text-[6.5px] font-bold uppercase tracking-[0.18em]"
            style={{
              color: book.coverBandInk,
              fontFamily: 'var(--font-mono), monospace',
            }}
          >
            faja de archivo
          </span>
        </div>
      )}

      <div className="relative z-10 flex items-center justify-between pl-1.5">
        <span
          className="text-[8px] font-bold uppercase tracking-[0.14em]"
          style={{ fontFamily: 'var(--font-mono), monospace' }}
        >
          N.º {book.folio}
        </span>
        <span
          className="h-2 w-2 border border-[#0B0B0B]"
          style={{ backgroundColor: book.coverAccent }}
        />
      </div>

      <div className="relative z-10 pl-1.5 my-auto">
        <p
          className={`leading-[1.06] font-semibold ${
            size === 'md' ? 'text-[14.5px]' : 'text-[12px]'
          }`}
          style={{ fontFamily: 'var(--font-newsreader), Georgia, serif' }}
        >
          {book.title}
        </p>
        {book.coverStyle === 'ruled' && (
          <div
            className="mt-2 h-[3px] w-9"
            style={{ backgroundColor: book.coverAccent }}
          />
        )}
        <p
          className="mt-1.5 text-[8px] font-bold uppercase tracking-[0.08em] opacity-85 leading-tight"
          style={{ fontFamily: 'var(--font-space), sans-serif' }}
        >
          {book.author}
        </p>
      </div>

      <div
        className={`relative z-10 pl-1.5 pt-1.5 border-t-2 flex items-center justify-between ${
          book.coverStyle === 'band' ? 'border-transparent' : 'border-current/25'
        }`}
      >
        <span
          className="text-[7px] font-semibold uppercase tracking-[0.12em] truncate"
          style={{ fontFamily: 'var(--font-mono), monospace' }}
        >
          {book.category === 'Editorial Indie' ? 'Indie' : book.category}
        </span>
        <span
          className="text-[7px] font-semibold tabular-nums"
          style={{ fontFamily: 'var(--font-mono), monospace' }}
        >
          {book.pages}p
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
  const prefersReducedMotion = useReducedMotion();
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
    const targets = NAV_ITEMS.map((item) => document.getElementById(item.id)).filter(
      (el): el is HTMLElement => el !== null
    );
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
        className="min-h-screen w-full overflow-x-clip bg-[#FFFFFF] text-[#0B0B0B] selection:bg-[#F5E663] selection:text-[#0B0B0B]"
        style={{ fontFamily: 'var(--font-space), sans-serif' }}
      >
        {/* Fixed Left Vertical Sidebar (Desktop) */}
        <aside
          aria-label="Índice vertical de La Rebelde"
          className="hidden lg:flex lg:w-64 lg:fixed lg:inset-y-0 lg:left-0 z-40 flex-col bg-[#0B0B0B] text-white border-r-2 border-[#0B0B0B] overflow-y-auto thin-scroll thin-scroll-dark"
        >
          {/* Vermilion status block */}
          <div className="bg-[#C81E1E] border-b-2 border-white/20 px-4 py-3.5 shrink-0">
            <div className="flex items-center justify-between gap-2">
              <span
                className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-white"
                style={{ fontFamily: 'var(--font-mono), monospace' }}
              >
                <span className="h-2 w-2 bg-[#F5E663] border border-[#0B0B0B] shrink-0" />
                Abierto hoy
              </span>
              <span
                className="bg-[#0B0B0B] px-1.5 py-0.5 text-[9.5px] font-semibold uppercase tracking-[0.12em] text-[#F5E663]"
                style={{ fontFamily: 'var(--font-mono), monospace' }}
              >
                Ed. 14
              </span>
            </div>
            <p
              className="mt-1.5 text-[10px] uppercase tracking-[0.12em] text-white/90"
              style={{ fontFamily: 'var(--font-mono), monospace' }}
            >
              Lun–Sáb 10–19 · Dom 12–19
            </p>
          </div>

          {/* Vertical Zine Masthead */}
          <div className="border-b-2 border-white/15 px-4 py-6 shrink-0">
            <a
              href="#inicio"
              onClick={() => setActiveSection('inicio')}
              className="group flex items-stretch justify-between gap-3 focus:outline-none"
            >
              <div className="min-w-0">
                <p
                  className="text-[9.5px] uppercase tracking-[0.2em] text-[#F5E663]"
                  style={{ fontFamily: 'var(--font-mono), monospace' }}
                >
                  Archivo impreso
                </p>
                <p
                  className="mt-1.5 text-[2.25rem] font-semibold leading-[0.88] tracking-[-0.02em] text-white group-hover:text-[#F5E663] transition-colors"
                  style={{ fontFamily: 'var(--font-newsreader), Georgia, serif' }}
                >
                  LA
                  <br />
                  REBELDE
                </p>
                <p
                  className="mt-2.5 text-[10px] uppercase tracking-[0.14em] text-white/70"
                  style={{ fontFamily: 'var(--font-mono), monospace' }}
                >
                  Librería &amp; galería
                </p>
              </div>
              <div
                aria-hidden="true"
                className="flex items-center justify-center border-l-2 border-[#C81E1E] pl-2.5 shrink-0"
              >
                <span
                  className="text-[9px] uppercase tracking-[0.24em] text-[#F5E663] [writing-mode:vertical-rl] rotate-180 select-none"
                  style={{ fontFamily: 'var(--font-mono), monospace' }}
                >
                  Barranco · Lima
                </span>
              </div>
            </a>
          </div>

          {/* Barranco Address */}
          <div className="border-b-2 border-white/15 px-4 py-3.5 shrink-0">
            <div className="flex items-start gap-2">
              <MapPin className="h-3.5 w-3.5 mt-0.5 text-[#F5E663] shrink-0" />
              <div className="min-w-0">
                <p className="text-[11.5px] font-semibold leading-snug text-white">
                  Jr. Batalla de Junín 260
                </p>
                <p
                  className="text-[9.5px] uppercase tracking-[0.12em] text-white/65"
                  style={{ fontFamily: 'var(--font-mono), monospace' }}
                >
                  A pasos del Puente de los Suspiros
                </p>
              </div>
            </div>
          </div>

          {/* Sharp Stacked Navigation Buttons */}
          <nav aria-label="Navegación principal" className="flex flex-col shrink-0">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={() => setActiveSection(item.id)}
                  className={`group flex items-center justify-between border-b border-white/15 px-4 py-3 text-[12px] font-bold uppercase tracking-[0.12em] transition-colors ${
                    isActive
                      ? 'bg-[#F5E663] text-[#0B0B0B]'
                      : 'text-white hover:bg-[#C81E1E] hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <span
                      className={`text-[10px] tabular-nums ${
                        isActive ? 'text-[#0B0B0B]' : 'text-[#F5E663]'
                      }`}
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      {item.index}
                    </span>
                    <span>{item.label}</span>
                  </span>
                  <ArrowUpRight
                    className={`h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${
                      isActive ? 'text-[#0B0B0B]' : 'text-white/50 group-hover:text-white'
                    }`}
                  />
                </a>
              );
            })}

            <button
              type="button"
              onClick={() => setListDrawerOpen(true)}
              aria-label={`Abrir lista de lectura (${reservedIds.length} ${
                reservedIds.length === 1 ? 'apartado' : 'apartados'
              })`}
              className="flex items-center justify-between border-b-2 border-[#C81E1E] bg-[#161616] px-4 py-3.5 text-[12px] font-bold uppercase tracking-[0.12em] text-white transition-colors hover:bg-[#F5E663] hover:text-[#0B0B0B] cursor-pointer group"
            >
              <span className="flex items-center gap-2">
                <Bookmark className="h-3.5 w-3.5 text-[#F5E663] group-hover:text-[#0B0B0B] shrink-0" />
                <span>Lista de lectura</span>
              </span>
              <span
                className="inline-flex h-5 min-w-[22px] items-center justify-center bg-[#C81E1E] px-1.5 text-[10px] font-bold tabular-nums text-white group-hover:bg-[#0B0B0B] group-hover:text-[#F5E663]"
                style={{ fontFamily: 'var(--font-mono), monospace' }}
              >
                {reservedIds.length}
              </span>
            </button>
          </nav>

          {/* Compact Issue Ledger & bottom clearance for ShowcaseFloatingBar */}
          <div className="mt-auto px-4 pt-5 pb-20 shrink-0">
            <div className="border-t border-white/15 pt-3 flex items-center justify-between text-[9.5px] uppercase tracking-[0.14em] text-white/60">
              <span style={{ fontFamily: 'var(--font-mono), monospace' }}>
                En agenda
              </span>
              <span
                className="text-[#F5E663] tabular-nums font-bold"
                style={{ fontFamily: 'var(--font-mono), monospace' }}
              >
                {rsvpIds.length} RSVP
              </span>
            </div>
            <p
              className="mt-1.5 text-[9px] uppercase tracking-[0.12em] text-white/45"
              style={{ fontFamily: 'var(--font-mono), monospace' }}
            >
              Fanzine &amp; fondo · 2026
            </p>
          </div>
        </aside>

        {/* Mobile Vermilion-and-Black Top Bar (< lg) */}
        <header className="sticky top-0 z-40 lg:hidden border-b-2 border-[#0B0B0B] bg-[#0B0B0B] text-white">
          <div className="flex items-stretch justify-between">
            <a
              href="#inicio"
              onClick={() => setMobileMenuOpen(false)}
              className="flex flex-col justify-center bg-[#C81E1E] px-3.5 py-2.5 border-r-2 border-[#0B0B0B] min-w-0"
            >
              <span
                className="text-[1.15rem] font-semibold leading-none tracking-[0.06em] text-white whitespace-nowrap"
                style={{ fontFamily: 'var(--font-newsreader), Georgia, serif' }}
              >
                LA REBELDE
              </span>
              <span
                className="mt-0.5 text-[8.5px] uppercase tracking-[0.14em] text-[#F5E663] whitespace-nowrap"
                style={{ fontFamily: 'var(--font-mono), monospace' }}
              >
                Barranco · Ed. 14
              </span>
            </a>

            <div className="flex items-stretch shrink-0">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setListDrawerOpen(true);
                }}
                aria-label={`Abrir lista de lectura (${reservedIds.length} ${
                  reservedIds.length === 1 ? 'apartado' : 'apartados'
                })`}
                className="flex items-center gap-1.5 border-l border-white/20 px-3 text-[10px] font-bold uppercase tracking-[0.1em] text-white hover:bg-[#F5E663] hover:text-[#0B0B0B] transition-colors cursor-pointer"
              >
                <Bookmark className="h-3.5 w-3.5 shrink-0" />
                <span
                  className="inline-flex h-5 min-w-[20px] items-center justify-center bg-[#F5E663] px-1 text-[10px] font-bold tabular-nums text-[#0B0B0B]"
                  style={{ fontFamily: 'var(--font-mono), monospace' }}
                >
                  {reservedIds.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
                aria-expanded={mobileMenuOpen}
                className="flex h-auto w-12 items-center justify-center border-l border-white/20 bg-[#0B0B0B] text-white hover:bg-[#C81E1E] transition-colors cursor-pointer"
              >
                {mobileMenuOpen ? (
                  <X className="h-5 w-5" />
                ) : (
                  <Menu className="h-5 w-5" />
                )}
              </button>
            </div>
          </div>
        </header>

        {/* Mobile Slide-Out Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <div
              className="fixed inset-0 z-50 lg:hidden flex"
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
                className="fixed inset-0 bg-[#0B0B0B]/70"
              />
              <motion.aside
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={{ duration: 0.28, ease: EASE_PRINT }}
                className="relative z-10 flex h-full w-[82vw] max-w-[300px] flex-col bg-[#0B0B0B] text-white border-r-4 border-[#C81E1E]"
              >
                <div className="flex items-center justify-between bg-[#C81E1E] px-4 py-3.5 border-b-2 border-[#0B0B0B]">
                  <div>
                    <p
                      className="text-[1.25rem] font-semibold leading-none text-white"
                      style={{
                        fontFamily: 'var(--font-newsreader), Georgia, serif',
                      }}
                    >
                      LA REBELDE
                    </p>
                    <p
                      className="mt-1 text-[9px] uppercase tracking-[0.16em] text-[#F5E663]"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      Abierto hoy · Ed. 14
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen(false)}
                    aria-label="Cerrar menú"
                    className="flex h-9 w-9 items-center justify-center border-2 border-white text-white hover:bg-[#0B0B0B] cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <nav aria-label="Navegación móvil" className="flex flex-col">
                  {NAV_ITEMS.map((item) => (
                    <a
                      key={item.id}
                      href={item.href}
                      onClick={() => {
                        setActiveSection(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className="flex items-center justify-between border-b border-white/15 px-4 py-4 text-[13px] font-bold uppercase tracking-[0.14em] text-white hover:bg-[#F5E663] hover:text-[#0B0B0B] transition-colors"
                    >
                      <span className="flex items-center gap-3">
                        <span
                          className="text-[11px] text-[#F5E663]"
                          style={{ fontFamily: 'var(--font-mono), monospace' }}
                        >
                          {item.index}
                        </span>
                        <span>{item.label}</span>
                      </span>
                      <ArrowUpRight className="h-4 w-4" />
                    </a>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      setListDrawerOpen(true);
                    }}
                    className="flex items-center justify-between border-b-2 border-[#C81E1E] bg-[#161616] px-4 py-4 text-[13px] font-bold uppercase tracking-[0.14em] text-white hover:bg-[#F5E663] hover:text-[#0B0B0B] cursor-pointer"
                  >
                    <span className="flex items-center gap-2.5">
                      <Bookmark className="h-4 w-4 text-[#F5E663]" />
                      <span>Lista de lectura</span>
                    </span>
                    <span
                      className="inline-flex h-5 min-w-[22px] items-center justify-center bg-[#C81E1E] px-1.5 text-[10px] font-bold text-white"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      {reservedIds.length}
                    </span>
                  </button>
                </nav>

                <div className="mt-auto border-t border-white/15 px-4 py-5 pb-20 text-[11.5px] text-white/80 space-y-1.5">
                  <p className="font-bold text-white">
                    Jr. Batalla de Junín 260, Barranco
                  </p>
                  <p
                    className="text-[10px] uppercase tracking-[0.12em] text-[#F5E663]"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    Lun–Sáb 10:00–19:00 · Dom 12:00–19:00
                  </p>
                </div>
              </motion.aside>
            </div>
          )}
        </AnimatePresence>

        {/* Main Broadsheet Content Pane */}
        <div className="lg:pl-64 min-w-0 w-full">
          <main>
            {/* Section 1: Vermilion & White Broadsheet Hero */}
            <section
              id="inicio"
              className="scroll-mt-20 lg:scroll-mt-0 bg-[#FFFFFF]"
            >
              {/* Full-width Vermilion Masthead Banner */}
              <div className="bg-[#C81E1E] text-white border-b-2 border-[#0B0B0B]">
                {/* Top Broadsheet Folio Rule */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#0B0B0B]/30 px-4 py-2.5 sm:px-8 lg:px-10 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/95">
                  <span style={{ fontFamily: 'var(--font-mono), monospace' }}>
                    Pliego N.º 14 · Barranco, Lima
                  </span>
                  <span
                    className="hidden sm:inline bg-[#0B0B0B] px-2 py-0.5 text-[#F5E663]"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    Librería independiente &amp; galería gráfica
                  </span>
                  <span style={{ fontFamily: 'var(--font-mono), monospace' }}>
                    8 títulos en mesa
                  </span>
                </div>

                {/* Masthead Headline Block */}
                <div className="px-4 py-9 sm:px-8 sm:py-12 lg:px-10 lg:py-14">
                  <motion.div
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, ease: EASE_PRINT }}
                    className="max-w-5xl"
                  >
                    <p
                      className="inline-block border-2 border-[#0B0B0B] bg-[#F5E663] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[#0B0B0B] shadow-[3px_3px_0px_#0B0B0B]"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      Edición de archivo · Catálogo curado a mano
                    </p>

                    <h1
                      className="mt-5 text-[clamp(2.35rem,6.4vw,5.15rem)] font-semibold uppercase leading-[0.94] tracking-[-0.025em] text-white"
                      style={{
                        fontFamily: 'var(--font-newsreader), Georgia, serif',
                      }}
                    >
                      LIBROS ELEGIDOS POR PERSONAS
                    </h1>

                    <div className="mt-5 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
                      <p className="max-w-2xl text-[15.5px] sm:text-[17px] leading-[1.6] text-white/95 font-medium">
                        En una casona de Jr. Batalla de Junín reunimos
                        literatura escrita por mujeres, poesía, ensayo y sellos
                        independientes latinoamericanos.{' '}
                        <span
                          className="italic font-semibold text-[#F5E663]"
                          style={{
                            fontFamily: 'var(--font-newsreader), Georgia, serif',
                          }}
                        >
                          No por algoritmos:
                        </span>{' '}
                        cada ejemplar llega a mesa después de una lectura real.
                      </p>

                      <div className="flex flex-col sm:flex-row gap-3 shrink-0">
                        <a
                          href="#catalogo"
                          className="inline-flex items-center justify-center gap-2 border-2 border-[#0B0B0B] bg-[#F5E663] px-5 py-3 text-[11.5px] font-bold uppercase tracking-[0.14em] text-[#0B0B0B] shadow-[4px_4px_0px_#0B0B0B] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5"
                        >
                          Explorar catálogo
                          <ArrowDownRight className="h-4 w-4 shrink-0" />
                        </a>
                        <a
                          href="#recomendador"
                          className="inline-flex items-center justify-center gap-2 border-2 border-[#0B0B0B] bg-[#0B0B0B] px-5 py-3 text-[11.5px] font-bold uppercase tracking-[0.14em] text-white shadow-[4px_4px_0px_rgba(255,255,255,0.45)] transition-colors hover:bg-white hover:text-[#0B0B0B]"
                        >
                          <Sparkles className="h-3.5 w-3.5 text-[#F5E663] shrink-0" />
                          Recomendador
                        </a>
                      </div>
                    </div>
                  </motion.div>
                </div>
              </div>

              {/* Scrolling Yellow Editorial Marquee Ribbon */}
              <div
                aria-label="Aviso editorial de temporada"
                className="w-full overflow-hidden border-b-2 border-[#0B0B0B] bg-[#F5E663] py-2.5"
              >
                {prefersReducedMotion ? (
                  <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1 px-4 text-[11px] font-bold uppercase tracking-[0.16em] text-[#0B0B0B]">
                    {MARQUEE_ITEMS.slice(0, 4).map((item, idx) => (
                      <span key={item} className="inline-flex items-center gap-5">
                        <span>{item}</span>
                        {idx < 3 && (
                          <span aria-hidden="true" className="text-[#C81E1E]">
                            ◆
                          </span>
                        )}
                      </span>
                    ))}
                  </div>
                ) : (
                  <motion.div
                    className="flex w-max items-center"
                    animate={{ x: ['0%', '-50%'] }}
                    transition={{
                      repeat: Infinity,
                      repeatType: 'loop',
                      duration: 24,
                      ease: 'linear',
                    }}
                  >
                    {[0, 1].map((dup) => (
                      <div
                        key={dup}
                        aria-hidden={dup === 1}
                        className="flex items-center shrink-0"
                      >
                        {MARQUEE_ITEMS.map((item) => (
                          <span
                            key={`${dup}-${item}`}
                            className="inline-flex items-center gap-5 px-2.5 text-[11.5px] font-bold uppercase tracking-[0.18em] text-[#0B0B0B] whitespace-nowrap"
                          >
                            <span>{item}</span>
                            <span
                              aria-hidden="true"
                              className="text-[#C81E1E] font-black"
                            >
                              ·
                            </span>
                          </span>
                        ))}
                      </div>
                    ))}
                  </motion.div>
                )}
              </div>

              {/* Crisp Black-Framed Photo + Newspaper Columns */}
              <div className="grid grid-cols-1 xl:grid-cols-12 border-b-2 border-[#0B0B0B]">
                {/* Photograph Frame */}
                <div className="xl:col-span-7 p-4 sm:p-8 lg:p-10 border-b-2 xl:border-b-0 xl:border-r-2 border-[#0B0B0B] bg-white">
                  <figure className="border-2 border-[#0B0B0B] bg-[#0B0B0B] shadow-[6px_6px_0px_#0B0B0B]">
                    <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#0B0B0B]">
                      <Image
                        src="/images/projects/libreria-la-rebelde.webp"
                        alt="Sala principal y mesa de lectura de Librería La Rebelde en Barranco, con estanterías de madera y lámpara de bronce"
                        fill
                        priority
                        sizes="(max-width: 1280px) 100vw, 55vw"
                        className="object-cover object-center"
                      />
                    </div>
                    <figcaption className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 border-t-2 border-[#0B0B0B] bg-[#0B0B0B] px-3.5 py-2.5 text-white">
                      <span
                        className="italic text-[13.5px] text-white"
                        style={{
                          fontFamily: 'var(--font-newsreader), Georgia, serif',
                        }}
                      >
                        <strong className="not-italic mr-2 bg-[#F5E663] px-1.5 py-0.5 text-[9.5px] font-bold uppercase tracking-[0.14em] text-[#0B0B0B]">
                          Lámina I
                        </strong>
                        Mesa de lectura y archivo principal en la casona.
                      </span>
                      <span
                        className="text-[9.5px] uppercase tracking-[0.15em] text-[#F5E663] shrink-0"
                        style={{ fontFamily: 'var(--font-mono), monospace' }}
                      >
                        Jr. Batalla de Junín 260
                      </span>
                    </figcaption>
                  </figure>
                </div>

                {/* Newspaper Manifesto & Ledger Columns */}
                <div className="xl:col-span-5 flex flex-col justify-between bg-white">
                  <div className="p-5 sm:p-8 lg:p-9 border-b-2 border-[#0B0B0B]">
                    <span
                      className="inline-block bg-[#C81E1E] px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-[0.16em] text-white"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      Faja de temporada
                    </span>
                    <blockquote
                      className="mt-4 text-[1.45rem] sm:text-[1.7rem] italic leading-[1.28] text-[#0B0B0B]"
                      style={{
                        fontFamily: 'var(--font-newsreader), Georgia, serif',
                      }}
                    >
                      “Una librería independiente es un mapa afectivo: se lee
                      mejor cuando alguien te señala una página.”
                    </blockquote>
                    <p
                      className="mt-4 text-[10.5px] uppercase tracking-[0.14em] text-[#525252]"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      Nota editorial · Mesa de mostrador, Barranco
                    </p>
                  </div>

                  {/* 2px-bordered Newspaper Columns */}
                  <dl className="grid grid-cols-1 sm:grid-cols-3 xl:grid-cols-1 divide-y-2 sm:divide-y-0 sm:divide-x-2 xl:divide-x-0 xl:divide-y-2 divide-[#0B0B0B] flex-1">
                    <div className="p-5 sm:p-6 bg-white">
                      <dt
                        className="text-[9.5px] font-bold uppercase tracking-[0.18em] text-[#C81E1E]"
                        style={{ fontFamily: 'var(--font-mono), monospace' }}
                      >
                        Col. 01 · Curaduría
                      </dt>
                      <dd
                        className="mt-1.5 text-[16px] font-medium leading-snug text-[#0B0B0B]"
                        style={{
                          fontFamily: 'var(--font-newsreader), Georgia, serif',
                        }}
                      >
                        Literatura escrita por mujeres, poesía y ensayo
                      </dd>
                    </div>
                    <div className="p-5 sm:p-6 bg-[#F5E663]/35">
                      <dt
                        className="text-[9.5px] font-bold uppercase tracking-[0.18em] text-[#0B0B0B]"
                        style={{ fontFamily: 'var(--font-mono), monospace' }}
                      >
                        Col. 02 · Fondo editorial
                      </dt>
                      <dd
                        className="mt-1.5 text-[16px] font-medium leading-snug text-[#0B0B0B]"
                        style={{
                          fontFamily: 'var(--font-newsreader), Georgia, serif',
                        }}
                      >
                        Sellos independientes latinoamericanos
                      </dd>
                    </div>
                    <div className="p-5 sm:p-6 bg-white">
                      <dt
                        className="text-[9.5px] font-bold uppercase tracking-[0.18em] text-[#C81E1E]"
                        style={{ fontFamily: 'var(--font-mono), monospace' }}
                      >
                        Col. 03 · Encuentros
                      </dt>
                      <dd
                        className="mt-1.5 text-[16px] font-medium leading-snug text-[#0B0B0B]"
                        style={{
                          fontFamily: 'var(--font-newsreader), Georgia, serif',
                        }}
                      >
                        Lecturas en voz alta y galería de grabado
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>
            </section>

            {/* Section 2: Searchable & Filterable Book Catalog */}
            <section
              id="catalogo"
              className="scroll-mt-20 lg:scroll-mt-0 bg-[#FFFFFF] border-b-2 border-[#0B0B0B]"
            >
              {/* Section Header Bar */}
              <div className="border-b-2 border-[#0B0B0B] px-4 py-10 sm:px-8 lg:px-10">
                <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className="bg-[#0B0B0B] px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#F5E663]"
                        style={{ fontFamily: 'var(--font-mono), monospace' }}
                      >
                        02 · Catálogo curado
                      </span>
                      <span
                        className="border-2 border-[#0B0B0B] bg-[#C81E1E] px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] text-white"
                        style={{ fontFamily: 'var(--font-mono), monospace' }}
                      >
                        Fajas editoriales
                      </span>
                    </div>
                    <h2
                      className="mt-3 text-[2rem] sm:text-[2.75rem] font-bold leading-[1.02] tracking-[-0.02em] text-[#0B0B0B]"
                      style={{ fontFamily: 'var(--font-space), sans-serif' }}
                    >
                      Mesa de lectura y archivo
                    </h2>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center gap-4 max-w-xl">
                    <p className="text-[14px] leading-relaxed text-[#3F3F3F]">
                      Busca por título, autor, sello o código de archivo. Aparta
                      los ejemplares que quieras revisar en el mostrador de
                      Barranco.
                    </p>
                    <button
                      type="button"
                      onClick={() => setListDrawerOpen(true)}
                      className="shrink-0 inline-flex items-center justify-center gap-2 border-2 border-[#0B0B0B] bg-[#F5E663] px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#0B0B0B] shadow-[3px_3px_0px_#0B0B0B] hover:bg-[#0B0B0B] hover:text-[#F5E663] transition-colors cursor-pointer"
                    >
                      <Bookmark className="h-3.5 w-3.5 shrink-0" />
                      <span>Lista ({reservedIds.length})</span>
                    </button>
                  </div>
                </div>

                {/* Search & Filter Toolbar */}
                <div className="mt-8 flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
                  <div
                    className="flex flex-wrap items-center gap-2"
                    role="group"
                    aria-label="Filtrar por categoría"
                  >
                    {CATALOG_FILTERS.map((filter) => {
                      const isActive = activeCategory === filter;
                      return (
                        <button
                          key={filter}
                          type="button"
                          onClick={() => setActiveCategory(filter)}
                          aria-pressed={isActive}
                          className={`inline-flex items-center gap-2 border-2 border-[#0B0B0B] px-3 py-2 text-[11px] font-bold uppercase tracking-[0.1em] transition-colors cursor-pointer ${
                            isActive
                              ? 'bg-[#0B0B0B] text-[#F5E663] shadow-[3px_3px_0px_#C81E1E]'
                              : 'bg-white text-[#0B0B0B] hover:bg-[#F5E663]'
                          }`}
                        >
                          <span>{filter}</span>
                          <span
                            className={`px-1 py-0.5 text-[9.5px] tabular-nums leading-none ${
                              isActive
                                ? 'bg-[#C81E1E] text-white'
                                : 'bg-[#0B0B0B]/10 text-[#0B0B0B]'
                            }`}
                            style={{ fontFamily: 'var(--font-mono), monospace' }}
                          >
                            {categoryCounts[filter]}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="relative w-full xl:w-80">
                    <Search
                      className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#0B0B0B]"
                      aria-hidden="true"
                    />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(event) => setSearchQuery(event.target.value)}
                      placeholder="Buscar título, autor, sello o LR-978..."
                      aria-label="Buscar libros en el catálogo"
                      className="w-full border-2 border-[#0B0B0B] bg-white py-2.5 pl-9 pr-9 text-[13px] font-medium text-[#0B0B0B] placeholder:text-[#525252] focus:bg-[#F5E663]/20 focus:outline-none focus:border-[#C81E1E]"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        aria-label="Limpiar búsqueda"
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#0B0B0B] hover:text-[#C81E1E] cursor-pointer"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#3F3F3F]">
                  <span style={{ fontFamily: 'var(--font-mono), monospace' }}>
                    Mostrando {filteredBooks.length} de {BOOKS.length} títulos
                  </span>
                  {(activeCategory !== 'Todos' || searchQuery) && (
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="border-b-2 border-[#C81E1E] text-[#C81E1E] font-bold hover:text-[#0B0B0B] hover:border-[#0B0B0B] cursor-pointer"
                    >
                      Restablecer filtros
                    </button>
                  )}
                </div>
              </div>

              {/* 2-Column Broadsheet Catalog Grid */}
              {filteredBooks.length > 0 ? (
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-[2px] bg-[#0B0B0B]">
                  {filteredBooks.map((book) => {
                    const isReserved = reservedIds.includes(book.id);
                    const hasFeatured = Boolean(book.featuredBadge);

                    return (
                      <motion.article
                        key={book.id}
                        layout
                        initial={{ opacity: 0, y: 10 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.12 }}
                        transition={{ duration: 0.3, ease: EASE_PRINT }}
                        className="flex flex-col justify-between bg-white p-5 sm:p-7 hover:bg-[#FAF9F5] transition-colors"
                      >
                        <div>
                          {/* Top Wrap-Band (Faja Editorial) & Folio Strip */}
                          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#0B0B0B] pb-2.5">
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#0B0B0B]"
                                style={{
                                  fontFamily: 'var(--font-mono), monospace',
                                }}
                              >
                                {book.isbn}
                              </span>
                              <span
                                className={`inline-block border-2 border-[#0B0B0B] px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-[0.12em] ${
                                  hasFeatured
                                    ? 'bg-[#C81E1E] text-white'
                                    : 'bg-[#F5E663] text-[#0B0B0B]'
                                }`}
                                style={{
                                  fontFamily: 'var(--font-mono), monospace',
                                }}
                              >
                                {book.featuredBadge ?? book.category}
                              </span>
                            </div>
                            <span
                              className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#525252] tabular-nums"
                              style={{
                                fontFamily: 'var(--font-mono), monospace',
                              }}
                            >
                              {book.pages} págs.
                            </span>
                          </div>

                          <div className="flex flex-col sm:flex-row gap-5 min-w-0">
                            <div className="flex sm:block items-start justify-between gap-4 shrink-0">
                              <BookPlate book={book} />
                              <div className="sm:hidden text-right">
                                <span
                                  className="text-[9.5px] font-bold uppercase tracking-[0.12em] text-[#C81E1E]"
                                  style={{
                                    fontFamily: 'var(--font-mono), monospace',
                                  }}
                                >
                                  {book.secondaryLabel}
                                </span>
                                <p
                                  className="mt-1 text-[24px] font-bold tabular-nums text-[#0B0B0B]"
                                  style={{
                                    fontFamily:
                                      'var(--font-newsreader), Georgia, serif',
                                  }}
                                >
                                  S/ {book.price}
                                </p>
                                <p
                                  className="mt-1 text-[9.5px] uppercase tracking-[0.1em] text-[#525252]"
                                  style={{
                                    fontFamily: 'var(--font-mono), monospace',
                                  }}
                                >
                                  {book.stockNote}
                                </p>
                              </div>
                            </div>

                            <div className="flex flex-1 flex-col min-w-0">
                              <span
                                className="hidden sm:inline text-[10px] font-bold uppercase tracking-[0.14em] text-[#C81E1E]"
                                style={{
                                  fontFamily: 'var(--font-mono), monospace',
                                }}
                              >
                                {book.secondaryLabel}
                              </span>
                              <h3
                                className="sm:mt-1 text-[1.5rem] sm:text-[1.65rem] font-semibold leading-[1.1] text-[#0B0B0B]"
                                style={{
                                  fontFamily:
                                    'var(--font-newsreader), Georgia, serif',
                                }}
                              >
                                {book.title}
                              </h3>
                              <p className="mt-1 text-[13.5px] font-bold text-[#262626]">
                                {book.author}
                              </p>
                              <p
                                className="mt-1 text-[10.5px] text-[#525252]"
                                style={{
                                  fontFamily: 'var(--font-mono), monospace',
                                }}
                              >
                                {book.publisher} · {book.editionYear}
                              </p>

                              {/* Editorial slip note */}
                              <blockquote
                                className="mt-4 border-l-4 border-[#C81E1E] bg-[#F5E663]/30 py-2.5 pl-3 pr-3 italic text-[14.5px] leading-[1.5] text-[#0B0B0B]"
                                style={{
                                  fontFamily:
                                    'var(--font-newsreader), Georgia, serif',
                                }}
                              >
                                “{book.note}”
                              </blockquote>
                            </div>
                          </div>
                        </div>

                        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t-2 border-[#0B0B0B]/15 pt-4">
                          <div className="hidden sm:flex items-baseline gap-3">
                            <span
                              className="text-[24px] font-bold tabular-nums text-[#0B0B0B]"
                              style={{
                                fontFamily:
                                  'var(--font-newsreader), Georgia, serif',
                              }}
                            >
                              S/ {book.price}
                            </span>
                            <span
                              className="text-[10px] font-medium uppercase tracking-[0.12em] text-[#525252]"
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
                            className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 border-2 border-[#0B0B0B] px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                              isReserved
                                ? 'bg-[#C81E1E] text-white shadow-[3px_3px_0px_#0B0B0B] hover:bg-[#A01515]'
                                : 'bg-white text-[#0B0B0B] hover:bg-[#0B0B0B] hover:text-[#F5E663]'
                            }`}
                          >
                            {isReserved ? (
                              <>
                                <BookmarkCheck className="h-3.5 w-3.5 shrink-0" />
                                Apartado en lista
                              </>
                            ) : (
                              <>
                                <Bookmark className="h-3.5 w-3.5 shrink-0" />
                                Apartar en tienda
                              </>
                            )}
                          </button>
                        </div>
                      </motion.article>
                    );
                  })}
                </div>
              ) : (
                <div className="p-10 sm:p-14 text-center bg-white">
                  <p
                    className="inline-block border-2 border-[#0B0B0B] bg-[#F5E663] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[#0B0B0B]"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    Sin coincidencias
                  </p>
                  <p
                    className="mt-4 text-[1.5rem] italic text-[#0B0B0B]"
                    style={{
                      fontFamily: 'var(--font-newsreader), Georgia, serif',
                    }}
                  >
                    No encontramos ejemplares con “{searchQuery}”.
                  </p>
                  <p className="mt-2 text-[14px] text-[#3F3F3F]">
                    Prueba con otro autor, editorial o código de archivo.
                  </p>
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="mt-6 border-2 border-[#0B0B0B] bg-[#0B0B0B] px-6 py-3 text-[11.5px] font-bold uppercase tracking-[0.14em] text-[#F5E663] shadow-[4px_4px_0px_#C81E1E] hover:bg-[#C81E1E] hover:text-white transition-colors cursor-pointer"
                  >
                    Ver los 8 libros
                  </button>
                </div>
              )}
            </section>

            {/* Section 3: Interactive Literary Recommender (Vivid Yellow & Black Print Card) */}
            <section
              id="recomendador"
              className="scroll-mt-20 lg:scroll-mt-0 bg-[#F5E663] border-b-2 border-[#0B0B0B] px-4 py-12 sm:px-8 sm:py-16 lg:px-10 lg:py-20"
            >
              <div className="border-b-2 border-[#0B0B0B] pb-7 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
                <div>
                  <span
                    className="inline-block bg-[#0B0B0B] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#F5E663]"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    03 · Consulta en mostrador
                  </span>
                  <h2
                    className="mt-3 text-[2rem] sm:text-[2.85rem] font-bold leading-[1.02] tracking-[-0.02em] text-[#0B0B0B]"
                    style={{ fontFamily: 'var(--font-space), sans-serif' }}
                  >
                    Recomendador del librero
                  </h2>
                </div>
                <p className="max-w-lg text-[14.5px] font-medium leading-relaxed text-[#0B0B0B]">
                  Tres preguntas rápidas, como cuando nos pides una lectura
                  junto al mostrador. La ficha impresa se actualiza al instante.
                </p>
              </div>

              <div className="mt-8 grid grid-cols-1 gap-8 xl:grid-cols-12 xl:gap-10 items-start">
                {/* Interactive Selector Steps */}
                <div className="xl:col-span-7 space-y-7 min-w-0">
                  {/* Step 01: Mood */}
                  <fieldset>
                    <legend className="flex items-center gap-2.5">
                      <span
                        className="inline-flex h-6 w-6 items-center justify-center bg-[#C81E1E] text-[11px] font-bold text-white border-2 border-[#0B0B0B]"
                        style={{ fontFamily: 'var(--font-mono), monospace' }}
                      >
                        01
                      </span>
                      <span
                        className="text-[1.25rem] font-semibold text-[#0B0B0B]"
                        style={{
                          fontFamily: 'var(--font-newsreader), Georgia, serif',
                        }}
                      >
                        ¿Qué ánimo buscas en la lectura?
                      </span>
                    </legend>
                    <div className="mt-3.5 grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {MOOD_OPTIONS.map((option) => {
                        const active = mood === option.value;
                        return (
                          <button
                            key={option.value}
                            type="button"
                            onClick={() => setMood(option.value)}
                            aria-pressed={active}
                            className={`flex flex-col items-start border-2 border-[#0B0B0B] p-4 text-left transition-all cursor-pointer ${
                              active
                                ? 'bg-[#0B0B0B] text-[#F5E663] shadow-[4px_4px_0px_#C81E1E] -translate-x-0.5 -translate-y-0.5'
                                : 'bg-white text-[#0B0B0B] hover:bg-[#0B0B0B] hover:text-white'
                            }`}
                          >
                            <span className="text-[13.5px] font-bold tracking-[0.01em]">
                              {option.value}
                            </span>
                            <span
                              className={`mt-1 text-[12px] ${
                                active ? 'text-white/85' : 'text-[#3F3F3F]'
                              }`}
                            >
                              {option.hint}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>

                  {/* Step 02: Length */}
                  <fieldset>
                    <legend className="flex items-center gap-2.5">
                      <span
                        className="inline-flex h-6 w-6 items-center justify-center bg-[#C81E1E] text-[11px] font-bold text-white border-2 border-[#0B0B0B]"
                        style={{ fontFamily: 'var(--font-mono), monospace' }}
                      >
                        02
                      </span>
                      <span
                        className="text-[1.25rem] font-semibold text-[#0B0B0B]"
                        style={{
                          fontFamily: 'var(--font-newsreader), Georgia, serif',
                        }}
                      >
                        ¿Cuántas páginas tienes en mente?
                      </span>
                    </legend>
                    <div className="mt-3.5 grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {LENGTH_OPTIONS.map((option) => {
                        const active = lengthPref === option.value;
                        return (
                          <button
                            key={option.value}
                            type="button"
                            onClick={() => setLengthPref(option.value)}
                            aria-pressed={active}
                            className={`flex flex-col items-start border-2 border-[#0B0B0B] p-4 text-left transition-all cursor-pointer ${
                              active
                                ? 'bg-[#0B0B0B] text-[#F5E663] shadow-[4px_4px_0px_#C81E1E] -translate-x-0.5 -translate-y-0.5'
                                : 'bg-white text-[#0B0B0B] hover:bg-[#0B0B0B] hover:text-white'
                            }`}
                          >
                            <span className="text-[13.5px] font-bold">
                              {option.value === 'Breve <150 págs'
                                ? 'Breve (<150 págs.)'
                                : option.value}
                            </span>
                            <span
                              className={`mt-1 text-[11.5px] ${
                                active ? 'text-white/85' : 'text-[#3F3F3F]'
                              }`}
                            >
                              {option.hint}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>

                  {/* Step 03: Format */}
                  <fieldset>
                    <legend className="flex items-center gap-2.5">
                      <span
                        className="inline-flex h-6 w-6 items-center justify-center bg-[#C81E1E] text-[11px] font-bold text-white border-2 border-[#0B0B0B]"
                        style={{ fontFamily: 'var(--font-mono), monospace' }}
                      >
                        03
                      </span>
                      <span
                        className="text-[1.25rem] font-semibold text-[#0B0B0B]"
                        style={{
                          fontFamily: 'var(--font-newsreader), Georgia, serif',
                        }}
                      >
                        ¿Para qué momento es el libro?
                      </span>
                    </legend>
                    <div className="mt-3.5 grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {FORMAT_OPTIONS.map((option) => {
                        const active = formatPref === option.value;
                        return (
                          <button
                            key={option.value}
                            type="button"
                            onClick={() => setFormatPref(option.value)}
                            aria-pressed={active}
                            className={`flex flex-col items-start border-2 border-[#0B0B0B] p-4 text-left transition-all cursor-pointer ${
                              active
                                ? 'bg-[#0B0B0B] text-[#F5E663] shadow-[4px_4px_0px_#C81E1E] -translate-x-0.5 -translate-y-0.5'
                                : 'bg-white text-[#0B0B0B] hover:bg-[#0B0B0B] hover:text-white'
                            }`}
                          >
                            <span className="text-[13.5px] font-bold">
                              {option.value}
                            </span>
                            <span
                              className={`mt-1 text-[12px] ${
                                active ? 'text-white/85' : 'text-[#3F3F3F]'
                              }`}
                            >
                              {option.hint}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>
                </div>

                {/* Black & Yellow Print Card Output */}
                <div className="xl:col-span-5 min-w-0">
                  <div className="border-2 border-[#0B0B0B] bg-[#0B0B0B] text-white shadow-[8px_8px_0px_#C81E1E]">
                    {/* Top Yellow Faja Strip */}
                    <div className="flex items-center justify-between gap-2 border-b-2 border-[#0B0B0B] bg-[#C81E1E] px-5 py-3">
                      <span
                        className="text-[10px] font-bold uppercase tracking-[0.18em] text-white"
                        style={{ fontFamily: 'var(--font-mono), monospace' }}
                      >
                        {recommendation.isExactMatch
                          ? 'Ficha recomendada'
                          : 'Alternativa cercana'}
                      </span>
                      <span
                        className="bg-[#F5E663] px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-[0.12em] text-[#0B0B0B]"
                        style={{ fontFamily: 'var(--font-mono), monospace' }}
                      >
                        {recommendation.book.category}
                      </span>
                    </div>

                    <div className="p-5 sm:p-6">
                      <AnimatePresence mode="wait">
                        <motion.div
                          key={recommendation.book.id}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -8 }}
                          transition={{ duration: 0.24, ease: EASE_PRINT }}
                        >
                          <div className="flex flex-col sm:flex-row gap-5 items-start">
                            <BookPlate book={recommendation.book} size="md" />
                            <div className="min-w-0 flex-1">
                              <p
                                className="text-[9.5px] uppercase tracking-[0.16em] text-[#F5E663]"
                                style={{
                                  fontFamily: 'var(--font-mono), monospace',
                                }}
                              >
                                {recommendation.book.isbn}
                              </p>
                              <h3
                                className="mt-1.5 text-[1.65rem] leading-[1.08] font-semibold text-white"
                                style={{
                                  fontFamily:
                                    'var(--font-newsreader), Georgia, serif',
                                }}
                              >
                                {recommendation.book.title}
                              </h3>
                              <p className="mt-1.5 text-[13.5px] font-bold text-[#F5E663]">
                                {recommendation.book.author}
                              </p>
                              <p
                                className="mt-1 text-[10.5px] text-white/75"
                                style={{
                                  fontFamily: 'var(--font-mono), monospace',
                                }}
                              >
                                {recommendation.book.publisher} ·{' '}
                                {recommendation.book.pages} págs.
                              </p>
                              <p
                                className="mt-4 inline-block border-2 border-[#F5E663] px-2.5 py-1 text-[22px] font-bold tabular-nums leading-none text-[#F5E663]"
                                style={{
                                  fontFamily:
                                    'var(--font-newsreader), Georgia, serif',
                                }}
                              >
                                S/ {recommendation.book.price}
                              </p>
                            </div>
                          </div>

                          <div className="mt-6 border-y border-white/20 py-4">
                            <p
                              className="text-[9.5px] font-bold uppercase tracking-[0.16em] text-[#F5E663]"
                              style={{
                                fontFamily: 'var(--font-mono), monospace',
                              }}
                            >
                              Por qué encaja con tu búsqueda
                            </p>
                            <p
                              className="mt-2 italic text-[15.5px] leading-[1.58] text-white"
                              style={{
                                fontFamily:
                                  'var(--font-newsreader), Georgia, serif',
                              }}
                            >
                              {recommendation.reason}
                            </p>
                          </div>
                        </motion.div>
                      </AnimatePresence>

                      <button
                        type="button"
                        onClick={() => toggleReserve(recommendation.book.id)}
                        aria-pressed={reservedIds.includes(recommendation.book.id)}
                        className={`mt-5 w-full inline-flex items-center justify-center gap-2 border-2 px-4 py-3.5 text-[11.5px] font-bold uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                          reservedIds.includes(recommendation.book.id)
                            ? 'border-[#C81E1E] bg-[#C81E1E] text-white hover:bg-[#A01515]'
                            : 'border-[#F5E663] bg-[#F5E663] text-[#0B0B0B] hover:bg-white hover:border-white'
                        }`}
                      >
                        {reservedIds.includes(recommendation.book.id) ? (
                          <>
                            <BookmarkCheck className="h-4 w-4 shrink-0" />
                            Ya está en tu lista
                          </>
                        ) : (
                          <>
                            <Bookmark className="h-4 w-4 shrink-0" />
                            Apartar en tienda
                          </>
                        )}
                      </button>

                      {/* Runner-up slip */}
                      <div className="mt-4 flex items-center justify-between gap-3 border border-white/25 bg-white/5 px-3.5 py-2.5 text-[12px]">
                        <span className="truncate text-white/90">
                          <span
                            className="text-[9.5px] font-bold uppercase tracking-[0.12em] text-[#F5E663] mr-1.5"
                            style={{
                              fontFamily: 'var(--font-mono), monospace',
                            }}
                          >
                            También:
                          </span>
                          <span
                            className="italic"
                            style={{
                              fontFamily:
                                'var(--font-newsreader), Georgia, serif',
                            }}
                          >
                            {recommendation.runnerUp.title}
                          </span>
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleReserve(recommendation.runnerUp.id)}
                          className="shrink-0 border-b-2 border-[#F5E663] text-[10px] font-bold uppercase tracking-[0.12em] text-[#F5E663] hover:text-white hover:border-white cursor-pointer"
                        >
                          {reservedIds.includes(recommendation.runnerUp.id)
                            ? 'Apartado'
                            : 'Apartar'}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Section 4: Barranco Cultural Calendar with Working RSVP */}
            <section
              id="agenda"
              className="scroll-mt-20 lg:scroll-mt-0 bg-[#FFFFFF] px-4 py-12 sm:px-8 sm:py-16 lg:px-10 lg:py-20"
            >
              <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between border-b-2 border-[#0B0B0B] pb-7">
                <div>
                  <span
                    className="inline-block bg-[#C81E1E] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-white"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    04 · Calendario de la casona
                  </span>
                  <h2
                    className="mt-3 text-[2rem] sm:text-[2.75rem] font-bold leading-[1.02] tracking-[-0.02em] text-[#0B0B0B]"
                    style={{ fontFamily: 'var(--font-space), sans-serif' }}
                  >
                    Agenda cultural en Barranco
                  </h2>
                </div>

                <div className="flex flex-col items-start lg:items-end gap-2">
                  <p className="text-[13.5px] font-medium text-[#3F3F3F]">
                    Ingreso libre hasta completar el aforo de cada sala.
                  </p>
                  {rsvpIds.length > 0 && (
                    <p
                      className="inline-flex items-center gap-1.5 border-2 border-[#0B0B0B] bg-[#C81E1E] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-white shadow-[3px_3px_0px_#0B0B0B]"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      <Check className="h-3.5 w-3.5" />
                      {rsvpIds.length}{' '}
                      {rsvpIds.length === 1
                        ? 'asistencia confirmada'
                        : 'asistencias confirmadas'}
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-8 border-2 border-[#0B0B0B] divide-y-2 divide-[#0B0B0B]">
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
                      initial={{ opacity: 0, y: 10 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.15 }}
                      transition={{ duration: 0.3, ease: EASE_PRINT }}
                      className="grid grid-cols-1 xl:grid-cols-12 bg-white"
                    >
                      {/* Date Stamp Block */}
                      <div
                        className={`xl:col-span-2 flex xl:flex-col items-center xl:items-start justify-between xl:justify-center gap-2 p-5 border-b-2 xl:border-b-0 xl:border-r-2 border-[#0B0B0B] transition-colors ${
                          isBooked
                            ? 'bg-[#C81E1E] text-white'
                            : 'bg-[#0B0B0B] text-white'
                        }`}
                      >
                        <div className="flex items-baseline gap-2 xl:block">
                          <span
                            className="text-[2.4rem] font-semibold leading-none tabular-nums"
                            style={{
                              fontFamily:
                                'var(--font-newsreader), Georgia, serif',
                            }}
                          >
                            {event.dayShort}
                          </span>
                          <span
                            className="xl:block text-[11px] font-bold uppercase tracking-[0.2em] text-[#F5E663]"
                            style={{
                              fontFamily: 'var(--font-mono), monospace',
                            }}
                          >
                            {event.monthShort}
                          </span>
                        </div>
                        <div className="text-right xl:text-left xl:mt-2">
                          <p
                            className="text-[10.5px] font-medium text-white/90"
                            style={{
                              fontFamily: 'var(--font-mono), monospace',
                            }}
                          >
                            {event.weekday} · {event.time}
                          </p>
                          <p
                            className="text-[9.5px] uppercase tracking-[0.14em] text-white/65"
                            style={{
                              fontFamily: 'var(--font-mono), monospace',
                            }}
                          >
                            {event.code}
                          </p>
                        </div>
                      </div>

                      {/* Event Details */}
                      <div className="xl:col-span-6 p-5 sm:p-6 min-w-0 flex flex-col justify-center">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className="border-2 border-[#0B0B0B] bg-[#F5E663] px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-[0.12em] text-[#0B0B0B]"
                            style={{
                              fontFamily: 'var(--font-mono), monospace',
                            }}
                          >
                            {event.kind}
                          </span>
                          <span
                            className="text-[10.5px] font-semibold uppercase tracking-[0.1em] text-[#525252]"
                            style={{
                              fontFamily: 'var(--font-mono), monospace',
                            }}
                          >
                            {event.room}
                          </span>
                        </div>
                        <h3
                          className="mt-2.5 text-[1.45rem] sm:text-[1.65rem] font-semibold leading-[1.12] text-[#0B0B0B]"
                          style={{
                            fontFamily:
                              'var(--font-newsreader), Georgia, serif',
                          }}
                        >
                          {event.title}
                        </h3>
                        <p className="mt-2 text-[13.5px] leading-relaxed text-[#3F3F3F]">
                          {event.description}
                        </p>
                        <p
                          className="mt-2 italic text-[13.5px] text-[#0B0B0B]"
                          style={{
                            fontFamily:
                              'var(--font-newsreader), Georgia, serif',
                          }}
                        >
                          {event.host}
                        </p>
                      </div>

                      {/* Capacity Bar + RSVP Toggle */}
                      <div className="xl:col-span-4 p-5 sm:p-6 border-t-2 xl:border-t-0 xl:border-l-2 border-[#0B0B0B] bg-[#FAFAFA] flex flex-col justify-center gap-4">
                        <div>
                          <div className="flex items-center justify-between text-[10.5px] font-bold text-[#0B0B0B]">
                            <span
                              className="uppercase tracking-[0.12em]"
                              style={{
                                fontFamily: 'var(--font-mono), monospace',
                              }}
                            >
                              Aforo
                            </span>
                            <span
                              className="tabular-nums"
                              style={{
                                fontFamily: 'var(--font-mono), monospace',
                              }}
                            >
                              {bookedCount}/{event.capacity} lugares
                            </span>
                          </div>
                          <div className="mt-2 h-3 w-full border-2 border-[#0B0B0B] bg-white overflow-hidden">
                            <div
                              className={`h-full transition-all duration-300 ${
                                isBooked ? 'bg-[#C81E1E]' : 'bg-[#0B0B0B]'
                              }`}
                              style={{ width: `${fillPct}%` }}
                            />
                          </div>
                          <p
                            className="mt-1.5 text-[10.5px] font-medium text-[#525252]"
                            style={{
                              fontFamily: 'var(--font-mono), monospace',
                            }}
                          >
                            {seatsLeft}{' '}
                            {seatsLeft === 1
                              ? 'lugar disponible'
                              : 'lugares disponibles'}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => toggleRsvp(event.id)}
                          aria-pressed={isBooked}
                          className={`w-full inline-flex items-center justify-center gap-2 border-2 border-[#0B0B0B] px-4 py-3 text-[11px] font-bold uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                            isBooked
                              ? 'bg-[#C81E1E] text-white shadow-[3px_3px_0px_#0B0B0B] hover:bg-[#A01515]'
                              : 'bg-white text-[#0B0B0B] hover:bg-[#0B0B0B] hover:text-[#F5E663]'
                          }`}
                        >
                          {isBooked ? (
                            <>
                              <Check className="h-3.5 w-3.5 shrink-0" />
                              Asistencia confirmada
                            </>
                          ) : (
                            <>
                              <Calendar className="h-3.5 w-3.5 shrink-0" />
                              Confirmar asistencia (RSVP)
                            </>
                          )}
                        </button>
                      </div>
                    </motion.article>
                  );
                })}
              </div>
            </section>
          </main>

          {/* Crisp #0B0B0B Broadsheet Colophon Footer */}
          <footer
            id="libreria"
            className="scroll-mt-20 lg:scroll-mt-0 border-t-4 border-[#C81E1E] bg-[#0B0B0B] text-white px-4 pt-12 pb-24 sm:px-8 lg:px-10"
          >
            <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
              <div className="md:col-span-5">
                <p
                  className="text-[2.1rem] font-semibold leading-none tracking-[0.06em] text-white"
                  style={{ fontFamily: 'var(--font-newsreader), Georgia, serif' }}
                >
                  LA REBELDE
                </p>
                <p
                  className="mt-2 inline-block bg-[#F5E663] px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-[0.16em] text-[#0B0B0B]"
                  style={{ fontFamily: 'var(--font-mono), monospace' }}
                >
                  Librería independiente &amp; galería cultural
                </p>
                <p className="mt-5 max-w-sm text-[13.5px] leading-[1.68] text-white/80">
                  Catálogo curado con énfasis en literatura escrita por mujeres,
                  poesía, ensayo y editoriales independientes latinoamericanas.
                  Abierta a lectores curiosos y charlas sin prisa en Barranco.
                </p>
              </div>

              <div className="md:col-span-4 space-y-5">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#F5E663]" />
                  <div>
                    <p
                      className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#F5E663]"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      Dirección
                    </p>
                    <p className="mt-1 text-[14px] font-medium text-white">
                      Jr. Batalla de Junín 260, Barranco
                    </p>
                    <p className="text-[12.5px] text-white/65">
                      A pasos del Puente de los Suspiros, Lima
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#F5E663]" />
                  <div>
                    <p
                      className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#F5E663]"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      Horarios
                    </p>
                    <p className="mt-1 text-[14px] font-medium text-white">
                      Lun–Sáb 10:00–19:00 · Dom 12:00–19:00
                    </p>
                    <p className="text-[12.5px] text-white/65">
                      Sala de lectura y galería de ingreso libre
                    </p>
                  </div>
                </div>
              </div>

              <div className="md:col-span-3 flex flex-col justify-between gap-6">
                <div>
                  <p
                    className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#F5E663]"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    Índice del pliego
                  </p>
                  <ul className="mt-3 space-y-2 text-[12.5px] font-medium">
                    {NAV_ITEMS.map((item) => (
                      <li key={item.id}>
                        <a
                          href={item.href}
                          className="inline-flex items-center gap-2 text-white/85 hover:text-[#F5E663] transition-colors"
                        >
                          <span
                            className="text-[10px] text-[#C81E1E]"
                            style={{ fontFamily: 'var(--font-mono), monospace' }}
                          >
                            {item.index}
                          </span>
                          <span>{item.label}</span>
                        </a>
                      </li>
                    ))}
                    <li>
                      <button
                        type="button"
                        onClick={() => setListDrawerOpen(true)}
                        className="border-b border-[#F5E663] text-[#F5E663] hover:text-white hover:border-white cursor-pointer"
                      >
                        Libros apartados ({reservedIds.length})
                      </button>
                    </li>
                  </ul>
                </div>

                <div className="border-t border-white/20 pt-3 text-[11px] text-white/75">
                  En agenda:{' '}
                  <span className="font-bold text-[#F5E663] tabular-nums">
                    {rsvpIds.length}
                  </span>{' '}
                  {rsvpIds.length === 1
                    ? 'evento confirmado'
                    : 'eventos confirmados'}
                </div>
              </div>
            </div>

            <div className="mt-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-t-2 border-white/15 pt-5 text-[11px] text-white/65">
              <p
                className="italic text-[14px] text-white/80"
                style={{ fontFamily: 'var(--font-newsreader), Georgia, serif' }}
              >
                Concepto de rediseño funcional — Caso de estudio de portafolio
              </p>
              <p
                className="uppercase tracking-[0.16em] text-[10px]"
                style={{ fontFamily: 'var(--font-mono), monospace' }}
              >
                La Rebelde · Barranco · Lima · Ed. 14
              </p>
            </div>
          </footer>
        </div>

        {/* Reading List / Reserved Books Slide-Over Drawer */}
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
                className="flex-1 bg-[#0B0B0B]/70 cursor-default"
                aria-label="Cerrar panel de lista de lectura"
                onClick={() => setListDrawerOpen(false)}
              />
              <motion.aside
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ duration: 0.3, ease: EASE_PRINT }}
                className="relative z-10 flex h-full w-full max-w-md flex-col border-l-4 border-[#0B0B0B] bg-white text-[#0B0B0B]"
              >
                <div className="flex items-center justify-between border-b-2 border-[#0B0B0B] bg-[#C81E1E] px-6 py-5 text-white">
                  <div>
                    <p
                      className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#F5E663]"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      Mostrador de Barranco
                    </p>
                    <h2
                      className="mt-1 text-[1.6rem] font-semibold leading-none text-white"
                      style={{
                        fontFamily: 'var(--font-newsreader), Georgia, serif',
                      }}
                    >
                      Tu lista de lectura
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setListDrawerOpen(false)}
                    aria-label="Cerrar lista de lectura"
                    className="flex h-9 w-9 items-center justify-center border-2 border-white bg-[#0B0B0B] text-white hover:bg-[#F5E663] hover:text-[#0B0B0B] hover:border-[#0B0B0B] transition-colors cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto px-6 py-5 thin-scroll">
                  {reservedBooks.length === 0 ? (
                    <div className="border-2 border-dashed border-[#0B0B0B] bg-[#F5E663]/25 p-8 text-center">
                      <p
                        className="italic text-[1.2rem] font-medium text-[#0B0B0B]"
                        style={{
                          fontFamily: 'var(--font-newsreader), Georgia, serif',
                        }}
                      >
                        Aún no has apartado ningún título.
                      </p>
                      <p className="mt-2 text-[13px] text-[#3F3F3F]">
                        Usa el botón “Apartar en tienda” en el catálogo o en el
                        recomendador del librero.
                      </p>
                    </div>
                  ) : (
                    <ul className="divide-y-2 divide-[#0B0B0B]">
                      {reservedBooks.map((book) => (
                        <li
                          key={book.id}
                          className="flex items-start justify-between gap-4 py-4"
                        >
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className="bg-[#0B0B0B] px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.12em] text-[#F5E663]"
                                style={{
                                  fontFamily: 'var(--font-mono), monospace',
                                }}
                              >
                                {book.isbn}
                              </span>
                              <span
                                className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#525252]"
                                style={{
                                  fontFamily: 'var(--font-mono), monospace',
                                }}
                              >
                                {book.pages} págs.
                              </span>
                            </div>
                            <p
                              className="mt-1.5 text-[1.25rem] font-semibold leading-snug text-[#0B0B0B]"
                              style={{
                                fontFamily:
                                  'var(--font-newsreader), Georgia, serif',
                              }}
                            >
                              {book.title}
                            </p>
                            <p className="text-[12.5px] font-medium text-[#3F3F3F]">
                              {book.author}
                            </p>
                          </div>
                          <div className="flex flex-col items-end gap-2 shrink-0">
                            <span
                              className="text-[18px] font-bold tabular-nums text-[#0B0B0B]"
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
                              className="inline-flex items-center gap-1 border border-[#0B0B0B] px-2 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-[#0B0B0B] hover:bg-[#C81E1E] hover:text-white hover:border-[#C81E1E] transition-colors cursor-pointer"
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

                <div className="border-t-2 border-[#0B0B0B] bg-[#F5E663] px-6 py-5">
                  <div className="flex items-baseline justify-between">
                    <span
                      className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-[#0B0B0B]"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      Total estimado en tienda
                    </span>
                    <span
                      className="text-[26px] font-bold tabular-nums text-[#0B0B0B]"
                      style={{
                        fontFamily: 'var(--font-newsreader), Georgia, serif',
                      }}
                    >
                      S/ {reservedTotal}
                    </span>
                  </div>

                  {orderSubmitted ? (
                    <div className="mt-4 border-2 border-[#0B0B0B] bg-white p-3.5 text-[12.5px] leading-relaxed text-[#0B0B0B] shadow-[4px_4px_0px_#C81E1E]">
                      <p className="font-bold text-[#C81E1E] flex items-center gap-1.5">
                        <Check className="h-4 w-4 shrink-0" />
                        Solicitud de apartado registrada (demo)
                      </p>
                      <p className="mt-1 text-[#262626]">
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
                      className="mt-4 w-full border-2 border-[#0B0B0B] bg-[#0B0B0B] px-4 py-3.5 text-[11.5px] font-bold uppercase tracking-[0.14em] text-white shadow-[4px_4px_0px_#C81E1E] transition-colors hover:bg-[#C81E1E] disabled:opacity-40 disabled:shadow-none disabled:cursor-not-allowed cursor-pointer"
                    >
                      Separar para recojo en Barranco
                    </button>
                  )}

                  <p className="mt-2.5 text-[10.5px] font-medium text-[#0B0B0B]/85 text-center">
                    Sin pago anticipado · Recojo: Lun–Sáb 10:00–19:00 · Dom
                    12:00–19:00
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
