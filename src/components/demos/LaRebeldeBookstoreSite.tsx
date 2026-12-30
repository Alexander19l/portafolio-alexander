'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import {
  ArrowDownRight,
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

interface BookEntry {
  id: string;
  folio: string;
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
  coverStyle: 'ruled' | 'band' | 'archival' | 'framed';
  featuredBadge?: string;
}

interface CulturalEvent {
  id: string;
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
    coverBg: '#E6DCCB',
    coverInk: '#1B1917',
    coverAccent: '#9A2A2A',
    coverStyle: 'framed',
    featuredBadge: 'Clásico del barrio',
  },
  {
    id: 'canto-villano',
    folio: '02',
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
    coverBg: '#1B1917',
    coverInk: '#F6F1E7',
    coverAccent: '#C2A178',
    coverStyle: 'ruled',
    featuredBadge: 'Recomendación de la casa',
  },
  {
    id: 'trilce',
    folio: '03',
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
    coverBg: '#9A2A2A',
    coverInk: '#F6F1E7',
    coverAccent: '#E6DCCB',
    coverStyle: 'band',
  },
  {
    id: 'en-la-mitad-del-camino',
    folio: '04',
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
    coverBg: '#EDE4D3',
    coverInk: '#1B1917',
    coverAccent: '#9A2A2A',
    coverStyle: 'archival',
    featuredBadge: 'Tiraje corto',
  },
  {
    id: 'peregrinaciones-de-una-paria',
    folio: '05',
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
    coverBg: '#2E3430',
    coverInk: '#F6F1E7',
    coverAccent: '#C2A178',
    coverStyle: 'ruled',
  },
  {
    id: 'aves-sin-nido',
    folio: '06',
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
    coverBg: '#5C3A2E',
    coverInk: '#F6F1E7',
    coverAccent: '#E6DCCB',
    coverStyle: 'framed',
  },
  {
    id: 'cuadernos-de-la-neblina',
    folio: '07',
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
    coverBg: '#3A3531',
    coverInk: '#F6F1E7',
    coverAccent: '#C2A178',
    coverStyle: 'band',
    featuredBadge: 'Novedad indie',
  },
  {
    id: 'el-margen-y-la-imprenta',
    folio: '08',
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
    coverBg: '#C2A178',
    coverInk: '#1B1917',
    coverAccent: '#1B1917',
    coverStyle: 'archival',
  },
];

const CULTURAL_EVENTS: CulturalEvent[] = [
  {
    id: 'viernes-poesia',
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
      ? 'w-[122px] h-[176px] p-3.5'
      : 'w-[96px] h-[138px] p-2.5';

  return (
    <div
      className={`relative shrink-0 flex flex-col justify-between overflow-hidden select-none border border-[#1B1917]/20 ${dimensions}`}
      style={{
        backgroundColor: book.coverBg,
        color: book.coverInk,
      }}
      aria-hidden="true"
    >
      {/* Subtle printed binding crease */}
      <div
        className="pointer-events-none absolute inset-y-0 left-2 w-px opacity-20"
        style={{ backgroundColor: book.coverInk }}
      />

      {book.coverStyle === 'framed' && (
        <div
          className="pointer-events-none absolute inset-2 border opacity-45"
          style={{ borderColor: book.coverAccent }}
        />
      )}

      {book.coverStyle === 'band' && (
        <div
          className="pointer-events-none absolute inset-x-0 bottom-5 h-5 opacity-90 flex items-center justify-center"
          style={{ backgroundColor: book.coverAccent }}
        >
          <span
            className="text-[7px] uppercase tracking-[0.2em]"
            style={{
              color: book.coverBg,
              fontFamily: 'var(--font-mono), monospace',
            }}
          >
            edición de archivo
          </span>
        </div>
      )}

      <div className="relative z-10 flex items-center justify-between pl-1.5">
        <span
          className="text-[8px] uppercase tracking-[0.16em] opacity-80"
          style={{ fontFamily: 'var(--font-mono), monospace' }}
        >
          N.º {book.folio}
        </span>
        <span
          className="h-1.5 w-1.5"
          style={{ backgroundColor: book.coverAccent }}
        />
      </div>

      <div className="relative z-10 pl-1.5 my-auto">
        <p
          className={`leading-[1.08] font-medium ${
            size === 'md' ? 'text-[14px]' : 'text-[12px]'
          }`}
          style={{ fontFamily: 'var(--font-newsreader), Georgia, serif' }}
        >
          {book.title}
        </p>
        {book.coverStyle === 'ruled' && (
          <div
            className="mt-2 h-px w-8 opacity-75"
            style={{ backgroundColor: book.coverAccent }}
          />
        )}
        <p className="mt-1.5 text-[8.5px] uppercase tracking-[0.09em] opacity-80 leading-tight">
          {book.author}
        </p>
      </div>

      <div
        className={`relative z-10 pl-1.5 pt-1.5 border-t flex items-center justify-between ${
          book.coverStyle === 'band' ? 'border-transparent' : 'border-current/20'
        }`}
      >
        <span
          className="text-[7px] uppercase tracking-[0.12em] opacity-75 truncate"
          style={{ fontFamily: 'var(--font-mono), monospace' }}
        >
          {book.category === 'Editorial Indie' ? 'Indie' : book.category}
        </span>
        <span
          className="text-[7px] opacity-70"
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
        book.secondaryLabel.toLowerCase().includes(normalized)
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

  const navItems = [
    { href: '#catalogo', label: 'Catálogo' },
    { href: '#recomendador', label: 'Recomendador' },
    { href: '#agenda', label: 'Agenda' },
    { href: '#libreria', label: 'La librería' },
  ];

  const handleResetFilters = () => {
    setSearchQuery('');
    setActiveCategory('Todos');
  };

  return (
    <div
      className="min-h-screen w-full overflow-x-clip bg-[#F6F1E7] text-[#1B1917] paper-texture selection:bg-[#9A2A2A] selection:text-[#F6F1E7]"
      style={{ fontFamily: 'var(--font-jakarta), sans-serif' }}
    >
      {/* Top archival folio strip */}
      <div className="hidden md:block border-b border-[#1B1917]/15 bg-[#EFE8DA]/70">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-2 text-[10px] uppercase tracking-[0.18em] text-[#4A433B]">
          <span style={{ fontFamily: 'var(--font-mono), monospace' }}>
            Archivo N.º 14 · Barranco, Lima
          </span>
          <span
            className="italic normal-case tracking-normal text-[12px] text-[#1B1917]/80"
            style={{ fontFamily: 'var(--font-newsreader), Georgia, serif' }}
          >
            A pasos del Puente de los Suspiros
          </span>
          <span style={{ fontFamily: 'var(--font-mono), monospace' }}>
            Lun–Sáb 10:00–19:00 · Dom 12:00–19:00
          </span>
        </div>
      </div>

      {/* Masthead Header */}
      <header className="sticky top-0 z-40 border-b border-[#1B1917]/20 bg-[#F6F1E7]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:py-4">
          <a
            href="#inicio"
            className="group flex flex-col min-w-0 focus:outline-none"
            onClick={() => setMobileMenuOpen(false)}
          >
            <span
              className="text-[1.28rem] sm:text-[1.65rem] font-medium leading-none tracking-[0.16em] text-[#1B1917] transition-colors group-hover:text-[#9A2A2A] whitespace-nowrap"
              style={{ fontFamily: 'var(--font-newsreader), Georgia, serif' }}
            >
              LA REBELDE
            </span>
            <span
              className="mt-1 text-[9px] sm:text-[10px] uppercase tracking-[0.18em] text-[#6B6257] whitespace-nowrap"
              style={{ fontFamily: 'var(--font-mono), monospace' }}
            >
              Barranco · Jr. Junín 260
            </span>
          </a>

          <nav
            aria-label="Navegación principal"
            className="hidden lg:flex items-center gap-8"
          >
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-[12px] uppercase tracking-[0.14em] text-[#4A433B] transition-colors hover:text-[#9A2A2A] border-b border-transparent hover:border-[#9A2A2A] pb-0.5"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setListDrawerOpen(true)}
              className="flex items-center gap-2 border border-[#1B1917] bg-[#F6F1E7] px-2.5 sm:px-3.5 py-2 text-[11px] uppercase tracking-[0.12em] text-[#1B1917] transition-colors hover:bg-[#1B1917] hover:text-[#F6F1E7] cursor-pointer"
              aria-label={`Abrir lista de lectura (${reservedIds.length} ${reservedIds.length === 1 ? 'apartado' : 'apartados'})`}
            >
              <Bookmark className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden sm:inline">Lista de lectura</span>
              <span
                className={`inline-flex h-5 min-w-[20px] items-center justify-center px-1 text-[10px] tabular-nums ${
                  reservedIds.length > 0
                    ? 'bg-[#9A2A2A] text-[#F6F1E7]'
                    : 'bg-[#1B1917]/10 text-[#1B1917]'
                }`}
                style={{ fontFamily: 'var(--font-mono), monospace' }}
              >
                {reservedIds.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="lg:hidden flex h-10 w-10 items-center justify-center border border-[#1B1917]/30 bg-transparent text-[#1B1917] hover:border-[#1B1917] cursor-pointer"
              aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-[#1B1917]/15 bg-[#EFE8DA] px-4 py-4">
            <nav aria-label="Navegación móvil" className="flex flex-col">
              {navItems.map((item, idx) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between border-b border-[#1B1917]/12 py-3 text-[13px] uppercase tracking-[0.14em] text-[#1B1917] hover:text-[#9A2A2A]"
                >
                  <span>{item.label}</span>
                  <span
                    className="text-[10px] text-[#6B6257]"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    0{idx + 1}
                  </span>
                </a>
              ))}
              <div className="pt-3 flex items-center justify-between text-[11px] text-[#4A433B]">
                <span>Lun–Sáb 10:00–19:00</span>
                <span>Dom 12:00–19:00</span>
              </div>
            </nav>
          </div>
        )}
      </header>

      <main id="inicio">
        {/* Section 2: Split Editorial Hero */}
        <section className="border-b border-[#1B1917]/20">
          <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:py-20">
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-6 min-w-0">
                <div className="flex items-center gap-3">
                  <span className="h-px w-8 bg-[#9A2A2A] shrink-0" />
                  <span
                    className="text-[10px] sm:text-[11px] uppercase tracking-[0.18em] text-[#9A2A2A]"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    Librería independiente & galería cultural
                  </span>
                </div>

                <h1
                  className="mt-5 text-[2.2rem] sm:text-[3.1rem] lg:text-[3.6rem] xl:text-[4rem] font-normal leading-[1.06] tracking-[-0.015em] text-[#1B1917]"
                  style={{ fontFamily: 'var(--font-newsreader), Georgia, serif' }}
                >
                  Libros elegidos por personas,{' '}
                  <em className="italic text-[#9A2A2A]">no por algoritmos</em>
                </h1>

                <p className="mt-5 max-w-xl text-[15px] sm:text-[16px] leading-[1.7] text-[#4A433B]">
                  En una casona de Jr. Batalla de Junín reunimos literatura
                  escrita por mujeres, poesía, ensayo y editoriales
                  independientes latinoamericanas. Cada ejemplar llega a mesa
                  después de una lectura real.
                </p>

                <div className="mt-8 flex flex-col sm:flex-row sm:items-center gap-3.5">
                  <a
                    href="#catalogo"
                    className="inline-flex items-center justify-center gap-2 border border-[#1B1917] bg-[#1B1917] px-6 py-3.5 text-[12px] uppercase tracking-[0.14em] text-[#F6F1E7] transition-colors hover:border-[#9A2A2A] hover:bg-[#9A2A2A]"
                  >
                    Explorar catálogo
                    <ArrowDownRight className="h-4 w-4" />
                  </a>
                  <a
                    href="#recomendador"
                    className="inline-flex items-center justify-center gap-2 border border-[#1B1917]/40 bg-transparent px-6 py-3.5 text-[12px] uppercase tracking-[0.14em] text-[#1B1917] transition-colors hover:border-[#1B1917] hover:bg-[#EFE8DA]"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-[#9A2A2A]" />
                    Recomendador del librero
                  </a>
                </div>

                {/* Archival Colophon Ledger */}
                <dl className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-5 border-t border-[#1B1917]/15 pt-6">
                  <div>
                    <dt
                      className="text-[9.5px] uppercase tracking-[0.16em] text-[#6B6257]"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      Curaduría
                    </dt>
                    <dd
                      className="mt-1 text-[15px] leading-snug text-[#1B1917]"
                      style={{
                        fontFamily: 'var(--font-newsreader), Georgia, serif',
                      }}
                    >
                      Literatura escrita por mujeres, poesía y ensayo
                    </dd>
                  </div>
                  <div>
                    <dt
                      className="text-[9.5px] uppercase tracking-[0.16em] text-[#6B6257]"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      Fondo editorial
                    </dt>
                    <dd
                      className="mt-1 text-[15px] leading-snug text-[#1B1917]"
                      style={{
                        fontFamily: 'var(--font-newsreader), Georgia, serif',
                      }}
                    >
                      Sellos independientes latinoamericanos
                    </dd>
                  </div>
                  <div>
                    <dt
                      className="text-[9.5px] uppercase tracking-[0.16em] text-[#6B6257]"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      Encuentros
                    </dt>
                    <dd
                      className="mt-1 text-[15px] leading-snug text-[#1B1917]"
                      style={{
                        fontFamily: 'var(--font-newsreader), Georgia, serif',
                      }}
                    >
                      Lecturas en voz alta y galería de grabado
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="lg:col-span-6 min-w-0">
                <figure className="border border-[#1B1917]/20 bg-[#EFE8DA] p-2.5 sm:p-3.5">
                  <div className="relative aspect-[16/10] w-full overflow-hidden border border-[#1B1917]/15 bg-[#1B1917]">
                    <Image
                      src="/images/projects/libreria-la-rebelde.webp"
                      alt="Sala principal y mesa de lectura de Librería La Rebelde en Barranco, con estanterías de madera y lámpara de bronce"
                      fill
                      priority
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      className="object-cover object-center"
                    />
                  </div>
                  <figcaption className="mt-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 px-0.5 text-[11px] text-[#4A433B]">
                    <span
                      className="italic text-[13px] text-[#1B1917]"
                      style={{
                        fontFamily: 'var(--font-newsreader), Georgia, serif',
                      }}
                    >
                      Lámina I — Mesa de lectura y archivo principal en la casona.
                    </span>
                    <span
                      className="text-[9.5px] uppercase tracking-[0.15em] text-[#6B6257] shrink-0"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      Jr. Batalla de Junín 260
                    </span>
                  </figcaption>
                </figure>
              </div>
            </div>
          </div>

          {/* Printed book-band manifesto strip */}
          <div className="border-t border-[#1B1917]/15 bg-[#EFE8DA]">
            <div className="mx-auto flex max-w-6xl flex-col sm:flex-row sm:items-center sm:justify-between gap-2 px-4 py-3 sm:px-6">
              <span
                className="text-[10px] uppercase tracking-[0.18em] text-[#9A2A2A]"
                style={{ fontFamily: 'var(--font-mono), monospace' }}
              >
                Faja de temporada
              </span>
              <p
                className="italic text-[14px] sm:text-[15px] text-[#1B1917]"
                style={{ fontFamily: 'var(--font-newsreader), Georgia, serif' }}
              >
                “Una librería independiente es un mapa afectivo: se lee mejor
                cuando alguien te señala una página.”
              </p>
              <span
                className="hidden md:inline text-[10px] uppercase tracking-[0.16em] text-[#6B6257]"
                style={{ fontFamily: 'var(--font-mono), monospace' }}
              >
                8 títulos en exhibición
              </span>
            </div>
          </div>
        </section>

        {/* Section 3: Interactive Searchable & Filterable Book Catalog */}
        <section
          id="catalogo"
          className="scroll-mt-20 border-b border-[#1B1917]/20"
        >
          <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between border-b border-[#1B1917]/15 pb-8">
              <div>
                <p
                  className="text-[10px] uppercase tracking-[0.2em] text-[#9A2A2A]"
                  style={{ fontFamily: 'var(--font-mono), monospace' }}
                >
                  I. Catálogo curado
                </p>
                <h2
                  className="mt-2 text-[2rem] sm:text-[2.6rem] font-normal leading-[1.08] text-[#1B1917]"
                  style={{ fontFamily: 'var(--font-newsreader), Georgia, serif' }}
                >
                  Mesa de lectura y fondo de archivo
                </h2>
              </div>
              <p className="max-w-md text-[14px] leading-relaxed text-[#4A433B]">
                Busca por título, autor o sello. Marca los ejemplares que
                quieras apartar y los guardaremos a tu nombre en el mostrador de
                Barranco.
              </p>
            </div>

            {/* Search & Filter Toolbar */}
            <div className="mt-7 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filtrar por categoría">
                {CATALOG_FILTERS.map((filter) => {
                  const isActive = activeCategory === filter;
                  return (
                    <button
                      key={filter}
                      type="button"
                      onClick={() => setActiveCategory(filter)}
                      aria-pressed={isActive}
                      className={`inline-flex items-center gap-2 border px-3 py-2 text-[11px] uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                        isActive
                          ? 'border-[#1B1917] bg-[#1B1917] text-[#F6F1E7]'
                          : 'border-[#1B1917]/20 bg-transparent text-[#4A433B] hover:border-[#1B1917] hover:text-[#1B1917]'
                      }`}
                    >
                      <span>{filter}</span>
                      <span
                        className={`text-[10px] tabular-nums ${
                          isActive ? 'text-[#C2A178]' : 'text-[#6B6257]'
                        }`}
                        style={{ fontFamily: 'var(--font-mono), monospace' }}
                      >
                        {categoryCounts[filter]}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="relative w-full lg:w-72">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B6257]"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Buscar título, autor o sello..."
                  aria-label="Buscar libros en el catálogo"
                  className="w-full border border-[#1B1917]/25 bg-[#FAF6EE] py-2.5 pl-9 pr-9 text-[13px] text-[#1B1917] placeholder:text-[#6B6257]/80 focus:border-[#9A2A2A] focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Limpiar búsqueda"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#6B6257] hover:text-[#1B1917] cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-[10.5px] uppercase tracking-[0.14em] text-[#6B6257]">
              <span style={{ fontFamily: 'var(--font-mono), monospace' }}>
                Mostrando {filteredBooks.length} de {BOOKS.length} títulos
              </span>
              {(activeCategory !== 'Todos' || searchQuery) && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="border-b border-[#9A2A2A] text-[#9A2A2A] hover:text-[#1B1917] hover:border-[#1B1917] cursor-pointer"
                >
                  Restablecer filtros
                </button>
              )}
            </div>

            {/* Catalog Grid */}
            {filteredBooks.length > 0 ? (
              <div className="mt-6 grid grid-cols-1 gap-px bg-[#1B1917]/15 border border-[#1B1917]/15 lg:grid-cols-2">
                {filteredBooks.map((book) => {
                  const isReserved = reservedIds.includes(book.id);
                  return (
                    <article
                      key={book.id}
                      className="flex flex-col justify-between bg-[#F6F1E7] p-5 sm:p-6 transition-colors hover:bg-[#FAF6EE]"
                    >
                      <div className="flex flex-col sm:flex-row gap-5 min-w-0">
                        <div className="flex sm:block items-start justify-between gap-4">
                          <BookPlate book={book} />
                          <div className="sm:hidden text-right">
                            <span
                              className="text-[10px] uppercase tracking-[0.14em] text-[#9A2A2A]"
                              style={{
                                fontFamily: 'var(--font-mono), monospace',
                              }}
                            >
                              {book.secondaryLabel}
                            </span>
                            <p
                              className="mt-1 text-[20px] font-medium tabular-nums text-[#1B1917]"
                              style={{
                                fontFamily:
                                  'var(--font-newsreader), Georgia, serif',
                              }}
                            >
                              S/ {book.price}
                            </p>
                            <p
                              className="mt-0.5 text-[10px] uppercase tracking-[0.12em] text-[#6B6257]"
                              style={{
                                fontFamily: 'var(--font-mono), monospace',
                              }}
                            >
                              {book.pages} págs.
                            </p>
                            {book.featuredBadge && (
                              <span
                                className="mt-2 inline-block border border-[#C2A178] bg-[#EFE8DA] px-1.5 py-0.5 text-[8.5px] uppercase tracking-[0.12em] text-[#4A433B]"
                                style={{
                                  fontFamily: 'var(--font-mono), monospace',
                                }}
                              >
                                {book.featuredBadge}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-1 flex-col min-w-0">
                          <div className="hidden sm:flex items-center justify-between gap-3">
                            <span
                              className="text-[10px] uppercase tracking-[0.14em] text-[#9A2A2A] truncate"
                              style={{
                                fontFamily: 'var(--font-mono), monospace',
                              }}
                            >
                              {book.secondaryLabel}
                            </span>
                            <span
                              className="text-[10px] uppercase tracking-[0.12em] text-[#6B6257] shrink-0"
                              style={{
                                fontFamily: 'var(--font-mono), monospace',
                              }}
                            >
                              {book.pages} págs.
                            </span>
                          </div>

                          <h3
                            className="sm:mt-1.5 text-[1.45rem] font-normal leading-[1.15] text-[#1B1917]"
                            style={{
                              fontFamily:
                                'var(--font-newsreader), Georgia, serif',
                            }}
                          >
                            {book.title}
                          </h3>
                          <p className="mt-1 text-[13px] font-medium text-[#4A433B]">
                            {book.author}
                          </p>
                          <div className="mt-1 flex flex-wrap items-center gap-2">
                            <p
                              className="text-[10.5px] text-[#6B6257]"
                              style={{
                                fontFamily: 'var(--font-mono), monospace',
                              }}
                            >
                              {book.publisher} · {book.editionYear}
                            </p>
                            {book.featuredBadge && (
                              <span
                                className="hidden sm:inline-block border border-[#C2A178] bg-[#EFE8DA] px-1.5 py-0.5 text-[8.5px] uppercase tracking-[0.12em] text-[#4A433B]"
                                style={{
                                  fontFamily: 'var(--font-mono), monospace',
                                }}
                              >
                                {book.featuredBadge}
                              </span>
                            )}
                          </div>

                          {/* Handwritten-style shelf slip note */}
                          <blockquote
                            className="mt-4 border-l-2 border-[#C2A178] bg-[#EFE8DA]/65 py-2.5 pl-3 pr-3 italic text-[14px] leading-[1.55] text-[#302A24]"
                            style={{
                              fontFamily:
                                'var(--font-newsreader), Georgia, serif',
                            }}
                          >
                            “{book.note}”
                          </blockquote>
                        </div>
                      </div>

                      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#1B1917]/12 pt-4">
                        <div className="flex items-baseline gap-3">
                          <span
                            className="hidden sm:inline text-[21px] font-medium tabular-nums text-[#1B1917]"
                            style={{
                              fontFamily:
                                'var(--font-newsreader), Georgia, serif',
                            }}
                          >
                            S/ {book.price}
                          </span>
                          <span
                            className="text-[10px] uppercase tracking-[0.12em] text-[#6B6257]"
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
                          className={`inline-flex items-center gap-2 border px-3.5 py-2 text-[11px] uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                            isReserved
                              ? 'border-[#9A2A2A] bg-[#9A2A2A] text-[#F6F1E7] hover:bg-[#7E2121]'
                              : 'border-[#1B1917] bg-transparent text-[#1B1917] hover:bg-[#1B1917] hover:text-[#F6F1E7]'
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
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="mt-6 border border-[#1B1917]/20 bg-[#EFE8DA] p-10 text-center">
                <p
                  className="text-[1.4rem] italic text-[#1B1917]"
                  style={{ fontFamily: 'var(--font-newsreader), Georgia, serif' }}
                >
                  No encontramos ejemplares con “{searchQuery}”.
                </p>
                <p className="mt-2 text-[14px] text-[#4A433B]">
                  Prueba con otro autor o explora el catálogo completo de la
                  mesa.
                </p>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="mt-5 border border-[#1B1917] px-5 py-2.5 text-[11px] uppercase tracking-[0.14em] text-[#1B1917] hover:bg-[#1B1917] hover:text-[#F6F1E7] cursor-pointer"
                >
                  Ver los 8 libros
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Section 4: Interactive Literary Mood Recommender */}
        <section
          id="recomendador"
          className="scroll-mt-20 border-b border-[#1B1917]/20 bg-[#EFE8DA]"
        >
          <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
            <div className="border-b border-[#1B1917]/20 pb-7">
              <p
                className="text-[10px] uppercase tracking-[0.2em] text-[#9A2A2A]"
                style={{ fontFamily: 'var(--font-mono), monospace' }}
              >
                II. Consulta rápida en mostrador
              </p>
              <h2
                className="mt-2 text-[2rem] sm:text-[2.6rem] font-normal leading-[1.08] text-[#1B1917]"
                style={{ fontFamily: 'var(--font-newsreader), Georgia, serif' }}
              >
                Recomendador del librero
              </h2>
              <p className="mt-3 max-w-2xl text-[14.5px] leading-relaxed text-[#4A433B]">
                Tres preguntas breves, como cuando nos pides una lectura junto
                al mostrador. La ficha se actualiza al instante con el ejemplar
                que pondríamos en tus manos hoy.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10 items-start">
              {/* Controls */}
              <div className="lg:col-span-7 space-y-8 min-w-0">
                {/* Step 1: Mood */}
                <fieldset>
                  <legend className="flex items-baseline gap-2.5">
                    <span
                      className="text-[11px] uppercase tracking-[0.16em] text-[#9A2A2A]"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      01
                    </span>
                    <span
                      className="text-[1.2rem] text-[#1B1917]"
                      style={{
                        fontFamily: 'var(--font-newsreader), Georgia, serif',
                      }}
                    >
                      ¿Qué ánimo buscas en la lectura?
                    </span>
                  </legend>
                  <div className="mt-3.5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {MOOD_OPTIONS.map((option) => {
                      const active = mood === option.value;
                      return (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() => setMood(option.value)}
                          aria-pressed={active}
                          className={`flex flex-col items-start border p-3.5 text-left transition-colors cursor-pointer ${
                            active
                              ? 'border-[#1B1917] bg-[#1B1917] text-[#F6F1E7]'
                              : 'border-[#1B1917]/20 bg-[#F6F1E7] text-[#1B1917] hover:border-[#9A2A2A]'
                          }`}
                        >
                          <span className="text-[13px] font-semibold tracking-[0.01em]">
                            {option.value}
                          </span>
                          <span
                            className={`mt-1 text-[12px] ${
                              active ? 'text-[#C2A178]' : 'text-[#6B6257]'
                            }`}
                          >
                            {option.hint}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                {/* Step 2: Length */}
                <fieldset>
                  <legend className="flex items-baseline gap-2.5">
                    <span
                      className="text-[11px] uppercase tracking-[0.16em] text-[#9A2A2A]"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      02
                    </span>
                    <span
                      className="text-[1.2rem] text-[#1B1917]"
                      style={{
                        fontFamily: 'var(--font-newsreader), Georgia, serif',
                      }}
                    >
                      ¿Cuántas páginas tienes en mente?
                    </span>
                  </legend>
                  <div className="mt-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {LENGTH_OPTIONS.map((option) => {
                      const active = lengthPref === option.value;
                      return (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() => setLengthPref(option.value)}
                          aria-pressed={active}
                          className={`flex flex-col items-start border p-3.5 text-left transition-colors cursor-pointer ${
                            active
                              ? 'border-[#1B1917] bg-[#1B1917] text-[#F6F1E7]'
                              : 'border-[#1B1917]/20 bg-[#F6F1E7] text-[#1B1917] hover:border-[#9A2A2A]'
                          }`}
                        >
                          <span className="text-[13px] font-semibold">
                            {option.value === 'Breve <150 págs'
                              ? 'Breve (<150 págs.)'
                              : option.value}
                          </span>
                          <span
                            className={`mt-1 text-[11.5px] ${
                              active ? 'text-[#C2A178]' : 'text-[#6B6257]'
                            }`}
                          >
                            {option.hint}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                {/* Step 3: Format */}
                <fieldset>
                  <legend className="flex items-baseline gap-2.5">
                    <span
                      className="text-[11px] uppercase tracking-[0.16em] text-[#9A2A2A]"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      03
                    </span>
                    <span
                      className="text-[1.2rem] text-[#1B1917]"
                      style={{
                        fontFamily: 'var(--font-newsreader), Georgia, serif',
                      }}
                    >
                      ¿Para qué momento es el libro?
                    </span>
                  </legend>
                  <div className="mt-3.5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {FORMAT_OPTIONS.map((option) => {
                      const active = formatPref === option.value;
                      return (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() => setFormatPref(option.value)}
                          aria-pressed={active}
                          className={`flex flex-col items-start border p-3.5 text-left transition-colors cursor-pointer ${
                            active
                              ? 'border-[#1B1917] bg-[#1B1917] text-[#F6F1E7]'
                              : 'border-[#1B1917]/20 bg-[#F6F1E7] text-[#1B1917] hover:border-[#9A2A2A]'
                          }`}
                        >
                          <span className="text-[13px] font-semibold">
                            {option.value}
                          </span>
                          <span
                            className={`mt-1 text-[12px] ${
                              active ? 'text-[#C2A178]' : 'text-[#6B6257]'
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

              {/* Recommendation Index Card */}
              <div className="lg:col-span-5 min-w-0">
                <div className="border-2 border-[#1B1917] bg-[#F6F1E7] p-5 sm:p-7">
                  <div className="flex items-center justify-between gap-2 border-b border-[#1B1917]/20 pb-3">
                    <span
                      className="text-[10px] uppercase tracking-[0.18em] text-[#9A2A2A]"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      {recommendation.isExactMatch
                        ? 'Ficha recomendada'
                        : 'Alternativa cercana'}
                    </span>
                    <span
                      className="text-[10px] uppercase tracking-[0.14em] text-[#6B6257]"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      Estante · {recommendation.book.category}
                    </span>
                  </div>

                  <div className="mt-6 flex flex-col sm:flex-row gap-5 items-start">
                    <BookPlate book={recommendation.book} size="md" />
                    <div className="min-w-0 flex-1">
                      <h3
                        className="text-[1.6rem] leading-[1.1] font-normal text-[#1B1917]"
                        style={{
                          fontFamily: 'var(--font-newsreader), Georgia, serif',
                        }}
                      >
                        {recommendation.book.title}
                      </h3>
                      <p className="mt-1.5 text-[13.5px] font-medium text-[#4A433B]">
                        {recommendation.book.author}
                      </p>
                      <p
                        className="mt-1 text-[10.5px] text-[#6B6257]"
                        style={{ fontFamily: 'var(--font-mono), monospace' }}
                      >
                        {recommendation.book.publisher} ·{' '}
                        {recommendation.book.pages} págs.
                      </p>
                      <p
                        className="mt-4 text-[24px] font-medium tabular-nums text-[#1B1917]"
                        style={{
                          fontFamily: 'var(--font-newsreader), Georgia, serif',
                        }}
                      >
                        S/ {recommendation.book.price}
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 border-t border-b border-[#1B1917]/15 py-4">
                    <p
                      className="text-[9.5px] uppercase tracking-[0.16em] text-[#6B6257]"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      Por qué encaja con tu búsqueda
                    </p>
                    <p
                      className="mt-2 italic text-[15px] leading-[1.6] text-[#1B1917]"
                      style={{
                        fontFamily: 'var(--font-newsreader), Georgia, serif',
                      }}
                    >
                      {recommendation.reason}
                    </p>
                  </div>

                  <div className="mt-5 flex flex-col sm:flex-row gap-2.5">
                    <button
                      type="button"
                      onClick={() => toggleReserve(recommendation.book.id)}
                      aria-pressed={reservedIds.includes(recommendation.book.id)}
                      className={`flex-1 inline-flex items-center justify-center gap-2 border px-4 py-3 text-[11.5px] uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                        reservedIds.includes(recommendation.book.id)
                          ? 'border-[#9A2A2A] bg-[#9A2A2A] text-[#F6F1E7] hover:bg-[#7E2121]'
                          : 'border-[#1B1917] bg-[#1B1917] text-[#F6F1E7] hover:border-[#9A2A2A] hover:bg-[#9A2A2A]'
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
                  </div>

                  <div className="mt-5 flex items-center justify-between gap-3 bg-[#EFE8DA] px-3.5 py-2.5 text-[12px] text-[#4A433B]">
                    <span className="truncate">
                      <span
                        className="text-[9.5px] uppercase tracking-[0.12em] text-[#6B6257] mr-1.5"
                        style={{ fontFamily: 'var(--font-mono), monospace' }}
                      >
                        También:
                      </span>
                      <span
                        className="italic text-[#1B1917]"
                        style={{
                          fontFamily: 'var(--font-newsreader), Georgia, serif',
                        }}
                      >
                        {recommendation.runnerUp.title}
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleReserve(recommendation.runnerUp.id)}
                      className="shrink-0 text-[10px] uppercase tracking-[0.12em] border-b border-[#1B1917]/50 text-[#1B1917] hover:text-[#9A2A2A] hover:border-[#9A2A2A] cursor-pointer"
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

        {/* Section 5: Barranco Cultural Calendar with Working RSVP */}
        <section id="agenda" className="scroll-mt-20">
          <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between border-b border-[#1B1917]/20 pb-8">
              <div>
                <p
                  className="text-[10px] uppercase tracking-[0.2em] text-[#9A2A2A]"
                  style={{ fontFamily: 'var(--font-mono), monospace' }}
                >
                  III. Calendario de la casona
                </p>
                <h2
                  className="mt-2 text-[2rem] sm:text-[2.6rem] font-normal leading-[1.08] text-[#1B1917]"
                  style={{ fontFamily: 'var(--font-newsreader), Georgia, serif' }}
                >
                  Agenda cultural en Barranco
                </h2>
              </div>

              <div className="flex flex-col items-start lg:items-end gap-1.5">
                <p className="text-[13.5px] text-[#4A433B]">
                  Ingreso libre hasta completar el aforo de cada sala.
                </p>
                {rsvpIds.length > 0 && (
                  <p
                    className="inline-flex items-center gap-1.5 border border-[#9A2A2A]/40 bg-[#9A2A2A]/10 px-2.5 py-1 text-[10px] uppercase tracking-[0.12em] text-[#9A2A2A]"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    <Check className="h-3 w-3" />
                    {rsvpIds.length}{' '}
                    {rsvpIds.length === 1
                      ? 'asistencia confirmada'
                      : 'asistencias confirmadas'}
                  </p>
                )}
              </div>
            </div>

            <div className="divide-y divide-[#1B1917]/15 border-b border-[#1B1917]/15">
              {CULTURAL_EVENTS.map((event) => {
                const isBooked = rsvpIds.includes(event.id);
                const bookedCount = event.baseBooked + (isBooked ? 1 : 0);
                const seatsLeft = event.capacity - bookedCount;
                const fillPct = Math.min(
                  100,
                  Math.round((bookedCount / event.capacity) * 100)
                );

                return (
                  <article
                    key={event.id}
                    className="grid grid-cols-1 gap-5 py-7 md:grid-cols-12 md:items-center md:gap-6"
                  >
                    {/* Date Stamp */}
                    <div className="md:col-span-2 flex md:flex-col items-baseline md:items-start gap-3 md:gap-0.5">
                      <span
                        className="text-[2rem] sm:text-[2.25rem] font-normal leading-none tabular-nums text-[#1B1917]"
                        style={{
                          fontFamily: 'var(--font-newsreader), Georgia, serif',
                        }}
                      >
                        {event.dayShort}
                      </span>
                      <span
                        className="text-[11px] uppercase tracking-[0.2em] text-[#9A2A2A]"
                        style={{ fontFamily: 'var(--font-mono), monospace' }}
                      >
                        {event.monthShort}
                      </span>
                      <span
                        className="text-[11px] text-[#6B6257] md:mt-1"
                        style={{ fontFamily: 'var(--font-mono), monospace' }}
                      >
                        {event.weekday} · {event.time}
                      </span>
                    </div>

                    {/* Event Details */}
                    <div className="md:col-span-6 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className="border border-[#C2A178] bg-[#EFE8DA] px-2 py-0.5 text-[9.5px] uppercase tracking-[0.14em] text-[#4A433B]"
                          style={{ fontFamily: 'var(--font-mono), monospace' }}
                        >
                          {event.kind}
                        </span>
                        <span
                          className="text-[10.5px] text-[#6B6257]"
                          style={{ fontFamily: 'var(--font-mono), monospace' }}
                        >
                          {event.room}
                        </span>
                      </div>
                      <h3
                        className="mt-2.5 text-[1.45rem] sm:text-[1.6rem] font-normal leading-[1.16] text-[#1B1917]"
                        style={{
                          fontFamily: 'var(--font-newsreader), Georgia, serif',
                        }}
                      >
                        {event.title}
                      </h3>
                      <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#4A433B]">
                        {event.description}
                      </p>
                      <p
                        className="mt-2 italic text-[13px] text-[#6B6257]"
                        style={{
                          fontFamily: 'var(--font-newsreader), Georgia, serif',
                        }}
                      >
                        {event.host}
                      </p>
                    </div>

                    {/* Live Seat Count + RSVP */}
                    <div className="md:col-span-4 flex flex-col md:items-end gap-3">
                      <div className="w-full md:max-w-[240px]">
                        <div className="flex items-center justify-between text-[10.5px] text-[#4A433B]">
                          <span
                            className="uppercase tracking-[0.12em]"
                            style={{
                              fontFamily: 'var(--font-mono), monospace',
                            }}
                          >
                            Aforo
                          </span>
                          <span
                            className="tabular-nums font-medium"
                            style={{
                              fontFamily: 'var(--font-mono), monospace',
                            }}
                          >
                            {bookedCount}/{event.capacity} lugares
                          </span>
                        </div>
                        <div className="mt-1.5 h-1.5 w-full bg-[#1B1917]/10 overflow-hidden">
                          <div
                            className={`h-full transition-all duration-300 ${
                              isBooked ? 'bg-[#9A2A2A]' : 'bg-[#1B1917]'
                            }`}
                            style={{ width: `${fillPct}%` }}
                          />
                        </div>
                        <p className="mt-1 text-[11px] text-[#6B6257] md:text-right">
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
                        className={`w-full md:w-auto inline-flex items-center justify-center gap-2 border px-4 py-2.5 text-[11px] uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                          isBooked
                            ? 'border-[#9A2A2A] bg-[#9A2A2A] text-[#F6F1E7] hover:bg-[#7E2121]'
                            : 'border-[#1B1917] bg-transparent text-[#1B1917] hover:bg-[#1B1917] hover:text-[#F6F1E7]'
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
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      {/* Section 6: Archival Footer */}
      <footer
        id="libreria"
        className="scroll-mt-20 border-t-2 border-[#C2A178] bg-[#1B1917] text-[#F6F1E7] pb-24 pt-14"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
            <div className="md:col-span-5">
              <p
                className="text-[1.85rem] font-normal tracking-[0.18em] text-[#F6F1E7]"
                style={{ fontFamily: 'var(--font-newsreader), Georgia, serif' }}
              >
                LA REBELDE
              </p>
              <p
                className="mt-1 text-[10px] uppercase tracking-[0.18em] text-[#C2A178]"
                style={{ fontFamily: 'var(--font-mono), monospace' }}
              >
                Librería independiente y galería cultural
              </p>
              <p className="mt-5 max-w-sm text-[14px] leading-[1.7] text-[#D7CFC1]">
                Catálogo curado con énfasis en literatura escrita por mujeres,
                poesía, ensayo y editoriales independientes latinoamericanas.
                Abierta a lectores curiosos y charlas sin prisa en Barranco.
              </p>
            </div>

            <div className="md:col-span-4 space-y-5">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C2A178]" />
                <div>
                  <p
                    className="text-[10px] uppercase tracking-[0.16em] text-[#C2A178]"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    Dirección
                  </p>
                  <p className="mt-1 text-[14px] text-[#F6F1E7]">
                    Jr. Batalla de Junín 260, Barranco
                  </p>
                  <p className="text-[13px] text-[#B8AE9E]">
                    A pasos del Puente de los Suspiros, Lima
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#C2A178]" />
                <div>
                  <p
                    className="text-[10px] uppercase tracking-[0.16em] text-[#C2A178]"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    Horarios
                  </p>
                  <p className="mt-1 text-[14px] text-[#F6F1E7]">
                    Lun–Sáb 10:00–19:00 · Dom 12:00–19:00
                  </p>
                  <p className="text-[13px] text-[#B8AE9E]">
                    Sala de lectura y galería de ingreso libre
                  </p>
                </div>
              </div>
            </div>

            <div className="md:col-span-3 flex flex-col justify-between gap-6">
              <div>
                <p
                  className="text-[10px] uppercase tracking-[0.16em] text-[#C2A178]"
                  style={{ fontFamily: 'var(--font-mono), monospace' }}
                >
                  Índice
                </p>
                <ul className="mt-3 space-y-2.5 text-[13px]">
                  {navItems.slice(0, 3).map((item) => (
                    <li key={item.href}>
                      <a
                        href={item.href}
                        className="text-[#D7CFC1] transition-colors hover:text-[#F6F1E7] border-b border-transparent hover:border-[#C2A178] pb-0.5"
                      >
                        {item.label}
                      </a>
                    </li>
                  ))}
                  <li>
                    <button
                      type="button"
                      onClick={() => setListDrawerOpen(true)}
                      className="text-[#D7CFC1] transition-colors hover:text-[#F6F1E7] border-b border-transparent hover:border-[#C2A178] pb-0.5 cursor-pointer"
                    >
                      Libros apartados ({reservedIds.length})
                    </button>
                  </li>
                </ul>
              </div>

              <div className="border-t border-[#F6F1E7]/15 pt-4 text-[11.5px] text-[#B8AE9E]">
                <p>
                  En agenda:{' '}
                  <span className="text-[#F6F1E7] tabular-nums">
                    {rsvpIds.length}
                  </span>{' '}
                  {rsvpIds.length === 1
                    ? 'evento confirmado'
                    : 'eventos confirmados'}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-12 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-t border-[#F6F1E7]/15 pt-6 text-[11px] text-[#B8AE9E]">
            <p
              className="italic text-[13.5px]"
              style={{ fontFamily: 'var(--font-newsreader), Georgia, serif' }}
            >
              Concepto de rediseño funcional — Caso de estudio de portafolio
            </p>
            <p
              className="uppercase tracking-[0.16em] text-[10px]"
              style={{ fontFamily: 'var(--font-mono), monospace' }}
            >
              La Rebelde · Barranco · Lima
            </p>
          </div>
        </div>
      </footer>

      {/* Reading List / Reserved Books Slide-Over Drawer */}
      {listDrawerOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-[#1B1917]/55 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-label="Lista de libros apartados"
        >
          <button
            type="button"
            className="flex-1 cursor-default"
            aria-label="Cerrar panel de lista de lectura"
            onClick={() => setListDrawerOpen(false)}
          />
          <aside className="flex h-full w-full max-w-md flex-col border-l border-[#1B1917] bg-[#F6F1E7] text-[#1B1917]">
            <div className="flex items-center justify-between border-b border-[#1B1917]/20 px-6 py-5">
              <div>
                <p
                  className="text-[10px] uppercase tracking-[0.18em] text-[#9A2A2A]"
                  style={{ fontFamily: 'var(--font-mono), monospace' }}
                >
                  Mostrador de Barranco
                </p>
                <h2
                  className="mt-1 text-[1.5rem] font-normal leading-none"
                  style={{ fontFamily: 'var(--font-newsreader), Georgia, serif' }}
                >
                  Tu lista de lectura
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setListDrawerOpen(false)}
                aria-label="Cerrar lista de lectura"
                className="flex h-9 w-9 items-center justify-center border border-[#1B1917]/25 hover:border-[#1B1917] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 thin-scroll">
              {reservedBooks.length === 0 ? (
                <div className="border border-dashed border-[#1B1917]/25 bg-[#EFE8DA]/60 p-8 text-center">
                  <p
                    className="italic text-[1.15rem] text-[#1B1917]"
                    style={{
                      fontFamily: 'var(--font-newsreader), Georgia, serif',
                    }}
                  >
                    Aún no has apartado ningún título.
                  </p>
                  <p className="mt-2 text-[13px] text-[#4A433B]">
                    Usa el botón “Apartar en tienda” en el catálogo o en el
                    recomendador del librero.
                  </p>
                </div>
              ) : (
                <ul className="divide-y divide-[#1B1917]/15">
                  {reservedBooks.map((book) => (
                    <li
                      key={book.id}
                      className="flex items-start justify-between gap-4 py-4"
                    >
                      <div className="min-w-0">
                        <p
                          className="text-[10px] uppercase tracking-[0.14em] text-[#6B6257]"
                          style={{ fontFamily: 'var(--font-mono), monospace' }}
                        >
                          {book.category} · {book.pages} págs.
                        </p>
                        <p
                          className="mt-0.5 text-[1.2rem] leading-snug text-[#1B1917]"
                          style={{
                            fontFamily: 'var(--font-newsreader), Georgia, serif',
                          }}
                        >
                          {book.title}
                        </p>
                        <p className="text-[12.5px] text-[#4A433B]">
                          {book.author}
                        </p>
                      </div>
                      <div className="flex flex-col items-end gap-2 shrink-0">
                        <span
                          className="text-[16px] tabular-nums text-[#1B1917]"
                          style={{
                            fontFamily: 'var(--font-newsreader), Georgia, serif',
                          }}
                        >
                          S/ {book.price}
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleReserve(book.id)}
                          aria-label={`Quitar ${book.title} de la lista`}
                          className="inline-flex items-center gap-1 text-[10.5px] uppercase tracking-[0.1em] text-[#6B6257] hover:text-[#9A2A2A] cursor-pointer"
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

            <div className="border-t border-[#1B1917]/20 bg-[#EFE8DA] px-6 py-5">
              <div className="flex items-baseline justify-between">
                <span
                  className="text-[10.5px] uppercase tracking-[0.16em] text-[#4A433B]"
                  style={{ fontFamily: 'var(--font-mono), monospace' }}
                >
                  Total estimado en tienda
                </span>
                <span
                  className="text-[24px] font-medium tabular-nums text-[#1B1917]"
                  style={{ fontFamily: 'var(--font-newsreader), Georgia, serif' }}
                >
                  S/ {reservedTotal}
                </span>
              </div>

              {orderSubmitted ? (
                <div className="mt-4 border border-[#9A2A2A] bg-[#F6F1E7] p-3.5 text-[12.5px] leading-relaxed text-[#1B1917]">
                  <p className="font-semibold text-[#9A2A2A] flex items-center gap-1.5">
                    <Check className="h-4 w-4 shrink-0" />
                    Solicitud de apartado registrada (demo)
                  </p>
                  <p className="mt-1 text-[#4A433B]">
                    Los ejemplares quedan separados en Jr. Batalla de Junín 260,
                    Barranco. Se pagan únicamente al recogerlos en tienda.
                  </p>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={reservedBooks.length === 0}
                  onClick={() => setOrderSubmitted(true)}
                  className="mt-4 w-full border border-[#1B1917] bg-[#1B1917] px-4 py-3 text-[11.5px] uppercase tracking-[0.14em] text-[#F6F1E7] transition-colors hover:border-[#9A2A2A] hover:bg-[#9A2A2A] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  Separar para recojo en Barranco
                </button>
              )}

              <p className="mt-2.5 text-[11px] text-[#6B6257] text-center">
                Sin pago anticipado · Recojo: Lun–Sáb 10:00–19:00 · Dom
                12:00–19:00
              </p>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

export default LaRebeldeBookstoreSite;
