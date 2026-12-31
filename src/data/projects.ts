export type ProjectCategory =
  | "Gastronomía"
  | "Oficios & Comercio"
  | "Cultura & Diseño"
  | "Salud & Bienestar"
  | "Servicios Técnicos"
  | "Inmobiliaria & Ocio";

export interface PlanningPhase {
  phase: string;
  title: string;
  detail: string;
}

export interface PaletteSwatch {
  name: string;
  hex: string;
}

export interface ProjectItem {
  slug: string;
  index: string;
  name: string;
  sector: string;
  category: ProjectCategory;
  location: string;
  realContext: string;
  summary: string;
  designStyle: string;
  designChoice: string;
  planning: PlanningPhase[];
  palette: PaletteSwatch[];
  fonts: {
    display: string;
    body: string;
    mono?: string;
  };
  interactiveHighlights: string[];
  heroImage: string;
  previewImage: string;
  featuredInHero?: "left" | "center" | "right";
  designTags: string[];
}

export const CATEGORIES: ProjectCategory[] = [
  "Gastronomía",
  "Oficios & Comercio",
  "Cultura & Diseño",
  "Salud & Bienestar",
  "Servicios Técnicos",
  "Inmobiliaria & Ocio",
];

export const PROJECTS: ProjectItem[] = [
  {
    slug: "cirujanos-barber-studio",
    index: "01",
    name: "Cirujanos Barber Studio",
    sector: "Barbería Boutique Privada",
    category: "Oficios & Comercio",
    location: "Av. Gral. Trinidad Morán 498, Lince",
    realContext: "Estudio privado cerca al Parque Castilla enfocado en visagismo y cita previa.",
    summary:
      "Rediseño editorial oscuro de alto contraste para una barbería privada en Lince. Permite explorar servicios de visagismo, rituales de barba y agendar una cita real por barbero, fecha y horario con ticket de confirmación inmediato.",
    designStyle: "Club Clásico Burdeos & Visagismo Quirúrgico",
    designChoice:
      "Alejé la barbería de un minimalismo neutro para darle carácter de club masculino limeño: burdeos profundo (#5C1D24), papel hueso cálido (#F3EFE7), tinta obsidiana (#161513) y Playfair Display recta. Una portada con monograma geométrico y tríptico de 3 columnas incluye tablero en vivo de disponibilidad por sillón.",
    planning: [
      {
        phase: "01",
        title: "Diagnóstico",
        detail: "Una barbería privada compite por confianza, oficio y puntualidad. El cliente quiere ver barberos, disponibilidad y tarifas sin ruido visual.",
      },
      {
        phase: "02",
        title: "Arquitectura",
        detail: "Cabecera de club con tríptico inicial, fundamentos técnicos, carta de servicios, perfiles de los 3 barberos, láminas de proporción, membresías y FAQ.",
      },
      {
        phase: "03",
        title: "Interacción",
        detail: "Tablero de disponibilidad diaria conectado a la reserva, perfiles con preselección de barbero, lookbook filtrable y ticket digital con código de barras.",
      },
      {
        phase: "04",
        title: "Conversión",
        detail: "Reserva clara en menos de 40 segundos con duración, tarifa en soles, membresías mensuales y dirección exacta junto al Parque Castilla.",
      },
    ],
    palette: [
      { name: "Burdeos Club", hex: "#5C1D24" },
      { name: "Hueso Cálido", hex: "#F3EFE7" },
      { name: "Obsidiana", hex: "#161513" },
      { name: "Acero Cepillado", hex: "#8A8D8F" },
    ],
    fonts: { display: "Playfair Display", body: "DM Sans", mono: "JetBrains Mono" },
    interactiveHighlights: [
      "Video editorial en bucle y regla de visagismo con paralaje al hacer scroll",
      "Tablero en vivo de disponibilidad por sillón y reserva directa con cada barbero",
      "Ticket de confirmación con código de barras monocromático y membresías",
    ],
    heroImage: "/images/projects/cirujanos-barber-studio.webp",
    previewImage: "/images/previews/cirujanos-barber-studio.webp",
    featuredInHero: "center",
    designTags: ["Club Burdeos", "Video & Paralaje", "7 Secciones"],
  },
  {
    slug: "alore-diseno-floral",
    index: "02",
    name: "Alore Diseño Floral",
    sector: "Estudio Botánico & Florería",
    category: "Oficios & Comercio",
    location: "Miraflores & Delivery Lima",
    realContext: "Florería limeña orientada a arreglos botánicos contemporáneos, bodas y delivery express.",
    summary:
      "Experiencia botánica táctil inspirada en papel de algodón y catálogos de jardín. Incluye un configurador funcional de ramos por ocasión, tamaño y paleta cromática, guía de cuidado por flor y pedido express con cálculo en soles.",
    designStyle: "Lookbook Botánico 50/50 Verde Ciprés",
    designChoice:
      "Portada editorial dividida 50/50 a sangre: mitad izquierda en verde ciprés sólido (#233329) con Fraunces sobre lino (#F6F2EA) y mitad derecha con fotografía botánica limpia de borde a borde. Cero degradados ni marcos recargados para que el color real de cada flor mande.",
    planning: [
      {
        phase: "01",
        title: "Diagnóstico",
        detail: "Quien encarga flores en Lima necesita visualizar el carácter del ramo, saber si llega hoy mismo y escribir una dedicatoria sin fricciones.",
      },
      {
        phase: "02",
        title: "Arquitectura",
        detail: "Portada 50/50 de libro botánico, colección de estación filtrable, taller de armado interactivo, eventos/suscripciones, manual de cuidado y FAQ.",
      },
      {
        phase: "03",
        title: "Interacción",
        detail: "Configurador en vivo (ocasión, tamaño, paleta floral plana, tarjeta dedicatoria), carga rápida desde colección y confirmación de despacho por distrito.",
      },
      {
        phase: "04",
        title: "Conversión",
        detail: "Tarifa transparente en soles para 8 distritos de Lima, reduciendo mensajes de ida y vuelta para entregas express y bodas íntimas.",
      },
    ],
    palette: [
      { name: "Ciprés Profundo", hex: "#233329" },
      { name: "Lino Cálido", hex: "#F6F2EA" },
      { name: "Rosa Seca", hex: "#B36A5E" },
      { name: "Tinta Umbra", hex: "#26211C" },
    ],
    fonts: { display: "Fraunces", body: "Plus Jakarta Sans", mono: "JetBrains Mono" },
    interactiveHighlights: [
      "Video botánico en bucle y lienzo floral animado sobre panel ciprés",
      "Configurador de ramos con vista plana de pigmentos y cálculo en S/",
      "Colección filtrable, guía de cuidado y despacho en 8 distritos",
    ],
    heroImage: "/images/projects/alore-diseno-floral.webp",
    previewImage: "/images/previews/alore-diseno-floral.webp",
    featuredInHero: "left",
    designTags: ["Portada 50/50", "Video & Canvas", "Lookbook Floral"],
  },
  {
    slug: "altamar-ceramics",
    index: "03",
    name: "Altamar Ceramics",
    sector: "Estudio de Cerámica Utilitaria",
    category: "Cultura & Diseño",
    location: "Barranco, Lima",
    realContext: "Estudio fundado en 2017 en Barranco especializado en piezas de autor y vajilla para restaurantes.",
    summary:
      "Galería escultórica wabi-sabi para un taller barranquino de gres de alta temperatura. Presenta un catálogo filtrable con cambio de esmalte en tiempo real, carrito deslizable funcional, reserva de talleres y cotización de vajilla gastronómica.",
    designStyle: "Minimalismo Escultórico Wabi-Sabi",
    designChoice:
      "Las piezas de cerámica exigen silencio visual. Usé yeso cálido (#F1EFEA), arcilla quemada y tipografía Cormorant Garamond con muchísimo aire negativo, permitiendo que la irregularidad de la piedra y el gres sean los protagonistas absolutos.",
    planning: [
      {
        phase: "01",
        title: "Diagnóstico",
        detail: "El estudio atiende dos públicos distintos: coleccionistas que compran piezas sueltas y chefs que encargan vajillas a medida.",
      },
      {
        phase: "02",
        title: "Arquitectura",
        detail: "Doble recorrido claro desde el inicio: tienda de colecciones por esmalte + bloque de encargos para cocina contemporánea y horarios de taller.",
      },
      {
        phase: "03",
        title: "Interacción",
        detail: "Filtro por línea (Mesa / Vasijas / Servicio), conmutador de esmalte por pieza, carrito lateral con cantidades y agenda de talleres de torno.",
      },
      {
        phase: "04",
        title: "Conversión",
        detail: "Flujo dual: checkout de piezas existentes y formulario técnico de tiraje mínimo para restaurantes y cafeterías.",
      },
    ],
    palette: [
      { name: "Yeso Caliza", hex: "#F1EFEA" },
      { name: "Gres Oscuro", hex: "#282522" },
      { name: "Óxido Pacífico", hex: "#8C543A" },
      { name: "Arena Fina", hex: "#D9D2C5" },
    ],
    fonts: { display: "Cormorant Garamond", body: "Plus Jakarta Sans", mono: "JetBrains Mono" },
    interactiveHighlights: [
      "Catálogo filtrable con selector de esmalte en vivo",
      "Carrito deslizable funcional (agregar, quitar, subtotales)",
      "Reserva de talleres de fin de semana y solicitud de vajilla B2B",
    ],
    heroImage: "/images/projects/altamar-ceramics.webp",
    previewImage: "/images/previews/altamar-ceramics.webp",
    featuredInHero: "right",
    designTags: ["Wabi-Sabi", "Aire Negativo", "Galería"],
  },
  {
    slug: "tostaduria-bisetti",
    index: "04",
    name: "Tostaduría Bisetti",
    sector: "Café de Especialidad desde 1958",
    category: "Gastronomía",
    location: "Av. Pedro de Osma 116, Barranco",
    realContext: "Referente histórico del café de especialidad peruano con granos de origen único.",
    summary:
      "Sitio con alma de prensa tostadora clásica para un ícono de Barranco. Incluye explorador sensorial de orígenes peruanos (Cajamarca, Junín, Villa Rica), un temporizador y calculadora real de extracción (V60, Chemex, AeroPress) y selector de bolsas.",
    designStyle: "Minimalismo Japonés Ma (Papel Washi)",
    designChoice:
      "Portada contemplativa centrada con espacio negativo generoso, papel washi (#FAF8F4), arena seca (#F1EDE5), tinta sumi (#231F1D) y arcilla tostada (#8B4A2B). Un filete vertical guía la mirada a la panorámica limpia de barra y luego a la historia de 1958, la curva de tueste, el laboratorio y la suscripción.",
    planning: [
      {
        phase: "01",
        title: "Diagnóstico",
        detail: "El cliente de café de especialidad busca trazabilidad (altura, proceso, notas) y una guía práctica para preparar bien el grano en casa.",
      },
      {
        phase: "02",
        title: "Arquitectura",
        detail: "Portada asimétrica despejada con herencia desde 1958, selector vertical de 3 valles peruanos, laboratorio de extracción sobre papel arena y fila limpia de bolsas.",
      },
      {
        phase: "03",
        title: "Interacción",
        detail: "Calculadora de ratio café/agua según método + cronómetro real con etapas (bloom, vertido, pausa) y selector de molienda.",
      },
      {
        phase: "04",
        title: "Conversión",
        detail: "Compra guiada de bolsas por método de preparación para que el usuario elija la molienda exacta sin errores.",
      },
    ],
    palette: [
      { name: "Papel Washi", hex: "#FAF8F4" },
      { name: "Arena Seca", hex: "#F1EDE5" },
      { name: "Tinta Sumi", hex: "#231F1D" },
      { name: "Arcilla Tostada", hex: "#8B4A2B" },
    ],
    fonts: { display: "Cormorant Garamond", body: "DM Sans", mono: "JetBrains Mono" },
    interactiveHighlights: [
      "Video de barra, lienzo de aroma y curva de tueste SVG animada",
      "Explorador sensorial de granos (Cajamarca, Junín, Villa Rica)",
      "Calculadora de ratio y cronómetro con anillo de extracción en vivo",
    ],
    heroImage: "/images/projects/tostaduria-bisetti.webp",
    previewImage: "/images/previews/tostaduria-bisetti.webp",
    designTags: ["Minimalismo Ma", "Video & Curva SVG", "Cronómetro Vivo"],
  },
  {
    slug: "el-pan-de-la-chola",
    index: "05",
    name: "El Pan de la Chola",
    sector: "Panadería de Masa Madre",
    category: "Gastronomía",
    location: "Miraflores · San Isidro · Surco",
    realContext: "Pioneros en Lima del pan de masa madre, harinas molidas en piedra y bollería laminada.",
    summary:
      "Almanaque cálido de panadería artesanal centrado en la fermentación lenta. Permite consultar el horario interactivo de horneado del día, filtrar panes y bollería por alérgenos y armar una canasta de recojo en tienda.",
    designStyle: "Poster Editorial Full-Bleed (Terracota & Mantequilla)",
    designChoice:
      "Rompí el fondo blanco con una portada fotográfica a pantalla completa (92vh) y bloques saturados de corteza terracota (#8E3B23), amarillo mantequilla (#F6D88C) y carbón horno (#1D1511), combinando titulares monumentales Newsreader con un dock de estado del horno.",
    planning: [
      {
        phase: "01",
        title: "Diagnóstico",
        detail: "El problema real de una panadería de masa madre es la pregunta constante: '¿a qué hora sale caliente el pan campesino?'.",
      },
      {
        phase: "02",
        title: "Arquitectura",
        detail: "Cronograma interactivo de tandas de horno, carta tabular con indicadores claros de ingredientes/alérgenos y lista de sedes limeñas.",
      },
      {
        phase: "03",
        title: "Interacción",
        detail: "Línea de tiempo horaria (07:00 a 17:00), filtros por categoría/dieta (Vegano, Integral, Bollería) y bolsa de pre-pedido con recojo por sede.",
      },
      {
        phase: "04",
        title: "Conversión",
        detail: "Pre-reserva rápida para asegurar piezas de alta rotación antes de que se agoten en mostrador.",
      },
    ],
    palette: [
      { name: "Terracota Corteza", hex: "#8E3B23" },
      { name: "Mantequilla Tibia", hex: "#F6D88C" },
      { name: "Carbón Horno", hex: "#1D1511" },
      { name: "Harina Crema", hex: "#FFF9F0" },
    ],
    fonts: { display: "Newsreader", body: "DM Sans", mono: "JetBrains Mono" },
    interactiveHighlights: [
      "Video de obrador en portada, marquesina de hornadas y barra de fermentación",
      "Cronograma interactivo 'Horneado del día' por franja horaria",
      "Carta filtrable por dieta y canasta deslizable de recojo",
    ],
    heroImage: "/images/projects/el-pan-de-la-chola.webp",
    previewImage: "/images/previews/el-pan-de-la-chola.webp",
    designTags: ["Full-Bleed Video", "Marquesina Horno", "Color Block"],
  },
  {
    slug: "libreria-la-rebelde",
    index: "06",
    name: "Librería La Rebelde",
    sector: "Librería Independiente & Galería",
    category: "Cultura & Diseño",
    location: "Jr. Batalla de Junín 260, Barranco",
    realContext: "Librería cultural y galería de arte cerca al Puente de los Suspiros, curada por sellos independientes.",
    summary:
      "Archivo literario vivo con catálogo buscable y filtrable por género, un recomendador de lecturas según estado de ánimo e interés, y calendario de conversatorios y presentaciones en Barranco con registro de asistencia.",
    designStyle: "Minimalismo Tipográfico Suizo (Archivo)",
    designChoice:
      "Cabecera de póster tipográfico a ancho completo seguida de una retícula de 3 columnas sobre papel archivo (#F8F8F6) con filetes de 1px (#DCDCD8) y un único punto rojo señalizador (#B91C1C). Integra libro destacado en mesa ('Canto villano'), catálogo curado, recomendador, directorio de sellos independientes y agenda.",
    planning: [
      {
        phase: "01",
        title: "Diagnóstico",
        detail: "El valor de una librería independiente está en la curaduría humana y la agenda cultural, imposibles de replicar por un e-commerce masivo.",
      },
      {
        phase: "02",
        title: "Arquitectura",
        detail: "Cabecera suiza de una sola línea, portada editorial limpia en 12 columnas, catálogo con fichas tipográficas sobrias, matriz de recomendación y horario tabulado.",
      },
      {
        phase: "03",
        title: "Interacción",
        detail: "Buscador instantáneo + filtro de sellos/géneros, test breve de recomendación literaria y botón de confirmación (RSVP) a eventos.",
      },
      {
        phase: "04",
        title: "Conversión",
        detail: "Apartado directo de títulos para recojo a pasos del Puente de los Suspiros y registro a clubes de lectura.",
      },
    ],
    palette: [
      { name: "Papel Archivo", hex: "#F8F8F6" },
      { name: "Tinta Objetiva", hex: "#121212" },
      { name: "Filete Retícula", hex: "#DCDCD8" },
      { name: "Rojo Señal", hex: "#B91C1C" },
    ],
    fonts: { display: "Space Grotesk", body: "Newsreader", mono: "JetBrains Mono" },
    interactiveHighlights: [
      "Buscador y filtro instantáneo de títulos curados",
      "Recomendador literario según ánimo y ritmo de lectura",
      "Agenda cultural en Barranco con registro RSVP funcional",
    ],
    heroImage: "/images/projects/libreria-la-rebelde.webp",
    previewImage: "/images/previews/libreria-la-rebelde.webp",
    designTags: ["Estilo Suizo", "Retícula 12 Col", "Archivo Plano"],
  },
  {
    slug: "el-cacaotal",
    index: "07",
    name: "El Cacaotal",
    sector: "Barra de Cacao Fino Bean-to-Bar",
    category: "Gastronomía",
    location: "Jr. Colina 111, Barranco",
    realContext: "Espacio dedicado al chocolate peruano fino de aroma y trazabilidad directa con productores.",
    summary:
      "Monografía sensorial de terroir peruano. Presenta un mapa/selector interactivo de 4 orígenes (Piura, Amazonas, Cusco, San Martín) con barras de notas de cata, constructor de vuelos de degustación y reserva de cata en Barranco.",
    designStyle: "Monografía Botánica de Terroir",
    designChoice:
      "Paleta cálida de cacao puro 75% (#201511), oro antiguo mate y crema pergamino. Las fichas tipográficas recuerdan libros de expedición botánica y atlas agrícolas, huyendo de la estética dulce y saturada de las chocolaterías comerciales.",
    planning: [
      {
        phase: "01",
        title: "Diagnóstico",
        detail: "El chocolate bean-to-bar peruano requiere pedagogía visual: explicar el origen, la variedad nativa y el perfil de cata antes de vender.",
      },
      {
        phase: "02",
        title: "Arquitectura",
        detail: "Apertura editorial de grano a barra, selector comparativo de 4 regiones peruanas, mesa de degustación interactiva y reservas en Jr. Colina.",
      },
      {
        phase: "03",
        title: "Interacción",
        detail: "Explorador de terroir con perfiles sensoriales (frutalidad, acidez, tostado, amargor), armado de vuelo de 3 barras y formulario de cata.",
      },
      {
        phase: "04",
        title: "Conversión",
        detail: "Reserva de mesa sensorial para grupos o compra curada del vuelo degustado.",
      },
    ],
    palette: [
      { name: "Cacao 75%", hex: "#201511" },
      { name: "Pergamino", hex: "#EFE7D9" },
      { name: "Oro Cosecha", hex: "#C29B48" },
      { name: "Pulpa Seca", hex: "#6B3826" },
    ],
    fonts: { display: "Fraunces", body: "DM Sans", mono: "JetBrains Mono" },
    interactiveHighlights: [
      "Video de cacao y mapa topográfico animado de altitud peruana",
      "Explorador comparativo de 4 terroirs peruanos de cacao",
      "Constructor de vuelo de degustación y reserva en barra de Barranco",
    ],
    heroImage: "/images/projects/el-cacaotal.webp",
    previewImage: "/images/previews/el-cacaotal.webp",
    designTags: ["Monografía", "Video & Topografía", "Gráficos Sensoriales"],
  },
  {
    slug: "rider-lab",
    index: "08",
    name: "Rider Lab",
    sector: "Taller de Bicicletas & Bike Fitting",
    category: "Servicios Técnicos",
    location: "Av. Santa Cruz 843, Miraflores",
    realContext: "Servicio técnico especializado en MTB, ruta, gravel y ajuste biomecánico en Miraflores.",
    summary:
      "Hoja de especificación técnica inspirada en el diseño suizo e industrial. Integra una calculadora real de mantenimiento y Bike Fitting (disciplina + servicios hidráulicos/suspensión + presupuesto en S/ y días estimados) y agenda de ingreso al taller.",
    designStyle: "Ficha Técnica Industrial Suiza",
    designChoice:
      "Papel técnico gris frío (#ECEEEB), negro industrial, azul cobalto de señalización y cifras monoespaciadas tabulares. Sin curvas blandas ni fotos stock de ciclistas sonriendo: todo comunica rigor mecánico y precisión milimétrica.",
    planning: [
      {
        phase: "01",
        title: "Diagnóstico",
        detail: "El ciclista busca transparencia inmediata: cuánto cuesta purgar frenos o hacer un servicio completo y cuántos días se quedará sin bici.",
      },
      {
        phase: "02",
        title: "Arquitectura",
        detail: "Encabezado de taller técnico con métricas reales, cotizador interactivo tipo orden de trabajo, matriz de protocolos Bike Fit y recepción.",
      },
      {
        phase: "03",
        title: "Interacción",
        detail: "Selector de disciplina (MTB / Ruta / Gravel / E-Bike), casillas acumulativas de mantenimiento con subtotal y tiempo de entrega en vivo.",
      },
      {
        phase: "04",
        title: "Conversión",
        detail: "Orden de ingreso generada al instante con código técnico y horario de entrega en Av. Santa Cruz.",
      },
    ],
    palette: [
      { name: "Aluminio Crudo", hex: "#ECEEEB" },
      { name: "Acero Negro", hex: "#14181B" },
      { name: "Azul Taller", hex: "#1F4FE0" },
      { name: "Grafito Línea", hex: "#CBD0CB" },
    ],
    fonts: { display: "Space Grotesk", body: "Plus Jakarta Sans", mono: "JetBrains Mono" },
    interactiveHighlights: [
      "Cotizador interactivo de mantenimiento y Bike Fit en soles",
      "Estimación automática de tiempo de entrega en días hábiles",
      "Agenda de recepción con generación de código de orden",
    ],
    heroImage: "/images/projects/rider-lab.webp",
    previewImage: "/images/previews/rider-lab.webp",
    designTags: ["Estilo Suizo", "Spec Sheet", "Tablas Monoespaciadas"],
  },
  {
    slug: "vertice-arquitectos",
    index: "09",
    name: "Vértice Arquitectos",
    sector: "Estudio de Arquitectura",
    category: "Cultura & Diseño",
    location: "Miraflores, Lima",
    realContext: "Oficina fundada en el año 2000 con obras multifamiliares, casas de playa y proyectos urbanos.",
    summary:
      "Portafolio arquitectónico en retícula suiza monocromática de máxima sobriedad. Incluye archivo filtrable por tipología, modal interactivo de plano/ficha técnica con métricas de área y materialidad, y formulario de encargo profesional.",
    designStyle: "Split-Screen 50/50 Arquitectónico",
    designChoice:
      "Dividí la pantalla 50/50 entre un panel obsidiana (#111214) con tipografía Space Grotesk monumental y conmutador de obras destacadas, y una fotografía full-bleed con cotas y retícula técnica en ocre (#C49A6C). El índice de proyectos opera como monografía interactiva.",
    planning: [
      {
        phase: "01",
        title: "Diagnóstico",
        detail: "Una oficina con más de dos décadas de obra necesita transmitir solidez estructural y criterio técnico desde el primer píxel.",
      },
      {
        phase: "02",
        title: "Arquitectura",
        detail: "Grilla rigurosa 12 columnas con coordenadas de índice, archivo filtrable por escala de obra, trayectoria desde el 2000 y mesa de encargos.",
      },
      {
        phase: "03",
        title: "Interacción",
        detail: "Filtro por tipología (Multifamiliar / Casas de Playa / Comercial / Urbano), inspector técnico modal por obra con esquema en plano SVG.",
      },
      {
        phase: "04",
        title: "Conversión",
        detail: "Brief estructurado de nuevo proyecto (terreno, distrito, m² estimados y año objetivo) orientado a clientes corporativos y familias.",
      },
    ],
    palette: [
      { name: "Obsidiana Obra", hex: "#111214" },
      { name: "Blanco Cal", hex: "#F8F8F6" },
      { name: "Concreto Crudo", hex: "#D8D8D4" },
      { name: "Ocre Técnico", hex: "#C49A6C" },
    ],
    fonts: { display: "Space Grotesk", body: "DM Sans", mono: "JetBrains Mono" },
    interactiveHighlights: [
      "Video arquitectónico con retícula CAD viva que sigue al cursor",
      "Archivo filtrable y modal con plano SVG que se dibuja en vivo",
      "Formulario de brief estructurado para nuevos encargos",
    ],
    heroImage: "/images/projects/vertice-arquitectos.webp",
    previewImage: "/images/previews/vertice-arquitectos.webp",
    designTags: ["Split-Screen 50/50", "Video & CAD Vivo", "Planos Animados"],
  },
  {
    slug: "la-canta-rana",
    index: "10",
    name: "La Canta Rana",
    sector: "Cebichería Clásica Barranquina",
    category: "Gastronomía",
    location: "Calle Génova 101, Barranco",
    realContext: "Clásica cebichería bohemia fundada hace más de 40 años, punto de encuentro criollo y futbolero.",
    summary:
      "Afiche costeño vernáculo con energía genuinamente limeña. Presenta carta marina filtrable por nivel de ají (Suave / Picante / Bravo), calculadora 'Arma tu mesa criolla' para compartir entre amigos y lista de espera para Génova 101.",
    designStyle: "Pop Color-Block Bauhaus Costeño",
    designChoice:
      "Explosión gráfica limeña: portada en azul Pacífico saturado (#0F4C81), cinta marquee en amarillo ají limo (#F6C731), sombras duras en rojo rocoto (#E23D28) y Archivo Black de alto impacto. Cero crema apagado: refleja la energía real de Génova 101.",
    planning: [
      {
        phase: "01",
        title: "Diagnóstico",
        detail: "El comensal pregunta tres cosas antes de ir: qué tan picante es cada plato, cuánto saldrá por persona y si hay cola a mediodía.",
      },
      {
        phase: "02",
        title: "Arquitectura",
        detail: "Banner de tradición y dirección, carta marina de lectura rápida con filtros de picor, armador de mesa compartida y cola virtual.",
      },
      {
        phase: "03",
        title: "Interacción",
        detail: "Filtro por categoría y nivel de ají, simulador de cuenta por número de personas y turno de mesa con tiempo estimado.",
      },
      {
        phase: "04",
        title: "Conversión",
        detail: "Inscripción sin estrés a la lista de espera del mediodía en Calle Génova con código de turno.",
      },
    ],
    palette: [
      { name: "Azul Pacífico", hex: "#0F4C81" },
      { name: "Ají Limo", hex: "#F6C731" },
      { name: "Rocoto", hex: "#E23D28" },
      { name: "Marino Profundo", hex: "#08243E" },
    ],
    fonts: { display: "Archivo Black", body: "Plus Jakarta Sans", mono: "JetBrains Mono" },
    interactiveHighlights: [
      "Lienzo de olas del Pacífico a 60fps y selector de picor Suave/Picante/Bravo",
      "Carta marina sincronizada y calculadora 'Arma tu mesa criolla'",
      "Registro rápido en lista de espera para Calle Génova",
    ],
    heroImage: "/images/projects/la-canta-rana.webp",
    previewImage: "/images/previews/la-canta-rana.webp",
    designTags: ["Pop Color-Block", "Olas 60fps", "Mood Picor"],
  },
  {
    slug: "vertical-escalada",
    index: "11",
    name: "Vertical Escalada",
    sector: "Gimnasio de Búlder & Escalada",
    category: "Salud & Bienestar",
    location: "Depor Plaza Campo de Marte, Jesús María",
    realContext: "Muro mixto con más de 125 m² de escalada, desplomes de 15°/30° y escuela desde cero.",
    summary:
      "Landing neo-brutalista utilitaria llena de tensión física. Incluye explorador interactivo de sectores y grados de bloque (Placa, 15°, 30°, Desplome · V0–V8), horario semanal filtrable con reserva de clase y calculadora de pases/membresías.",
    designStyle: "Neo-Brutalismo Utilitario",
    designChoice:
      "Bordes sólidos negros de 2px, concreto magnesia (#F0EFEA), amarillo seguridad de presa (#E1FA38) en dosis controladas y tipografía Archivo Black + Space Grotesk + JetBrains Mono para un impacto muscular y legible.",
    planning: [
      {
        phase: "01",
        title: "Diagnóstico",
        detail: "El principiante necesita perder el miedo a su primera clase y el escalador frecuente quiere saber qué grados, horarios y pases existen.",
      },
      {
        phase: "02",
        title: "Arquitectura",
        detail: "Titular de impacto con acceso al Campo de Marte, mapa interactivo de inclinaciones, horario semanal, guía de primera visita, FAQ y calculador de pases.",
      },
      {
        phase: "03",
        title: "Interacción",
        detail: "Selector de sector (Placa / 15° / 30° / Desplome) con rutas activas, filtro de clases por nivel + reserva y comparador mensual vs pase diario.",
      },
      {
        phase: "04",
        title: "Conversión",
        detail: "Cálculo instantáneo de ahorro mensual según frecuencia semanal e inscripción en un paso a Vertical Base.",
      },
    ],
    palette: [
      { name: "Concreto Magnesia", hex: "#F0EFEA" },
      { name: "Tinta Presa", hex: "#111111" },
      { name: "Volt Presa", hex: "#E1FA38" },
      { name: "Naranja Bloque", hex: "#FF5A1F" },
    ],
    fonts: { display: "Archivo Black", body: "DM Sans", mono: "JetBrains Mono" },
    interactiveHighlights: [
      "Explorador interactivo de inclinaciones y grados V0–V8",
      "Horario semanal filtrable con reserva rápida de clase",
      "Calculadora de pases vs membresía según visitas semanales",
    ],
    heroImage: "/images/projects/vertical-escalada.webp",
    previewImage: "/images/previews/vertical-escalada.webp",
    designTags: ["Neo-Brutalismo", "Bordes 2px", "Energía Física"],
  },
  {
    slug: "discos-eternos",
    index: "12",
    name: "Discos Eternos",
    sector: "Sello Independiente & Tienda de Vinilos",
    category: "Cultura & Diseño",
    location: "Barranco, Lima",
    realContext: "Sello barranquino dedicado a reediciones de rock peruano, psicodelia, post-punk y cultura analógica.",
    summary:
      "Fanzine digital de estética analógica. Cuenta con batea buscable de vinilos peruanos, un reproductor de tornamesa funcional con audio sintetizado en vivo mediante Web Audio API (disco girando, progreso y pistas) y carrito de ediciones.",
    designStyle: "Sello Analógico de Funda Kraft",
    designChoice:
      "Inspirado en catálogos y contraportadas de vinilos independientes: cartón kraft crema (#ECE7DC), papel funda (#F7F4EE), negro vinilo (#111111), naranja señal (#D94E1F) y tipografía Archivo Black + Space Grotesk con códigos DE-001.",
    planning: [
      {
        phase: "01",
        title: "Diagnóstico",
        detail: "El coleccionista compra por edición, prensado y atmósfera sonora; un listado frío sin contexto ni escucha pierde toda la magia.",
      },
      {
        phase: "02",
        title: "Arquitectura",
        detail: "Portada de funda kraft con fotografía limpia, cabina de escucha 33⅓ RPM, batea catalogada, proceso de prensado 180g, tasación de colecciones y mostrador.",
      },
      {
        phase: "03",
        title: "Interacción",
        detail: "Tornamesa funcional (Web Audio API) con vinilo giratorio, cambio de pista, filtros de catálogo, tasador de discos usados y carrito deslizable.",
      },
      {
        phase: "04",
        title: "Conversión",
        detail: "Reserva de tirajes numerados con aviso claro de stock limitado y entrega en Jr. Domeyer 248, Barranco o envíos nacionales.",
      },
    ],
    palette: [
      { name: "Cartón Kraft", hex: "#ECE7DC" },
      { name: "Negro Vinilo", hex: "#111111" },
      { name: "Naranja Señal", hex: "#D94E1F" },
      { name: "Papel Funda", hex: "#F7F4EE" },
    ],
    fonts: { display: "Archivo Black", body: "DM Sans", mono: "JetBrains Mono" },
    interactiveHighlights: [
      "Tornamesa Web Audio con onda sonora viva y modo Día Kraft / Noche Vinilo",
      "Batea filtrable, proceso de prensado 180g y tasador de colecciones",
      "Carrito deslizable de LPs con cálculo de envío",
    ],
    heroImage: "/images/projects/discos-eternos.webp",
    previewImage: "/images/previews/discos-eternos.webp",
    designTags: ["Kraft ↔ Noche", "Onda Audio Viva", "Archivo Vinyl"],
  },
  {
    slug: "ocuvet-oftalmologia",
    index: "13",
    name: "Ocuvet Oftalmología",
    sector: "Oftalmología Veterinaria Especializada",
    category: "Salud & Bienestar",
    location: "Miraflores, Lima",
    realContext: "Servicio médico hiperespecializado en diagnóstico, córnea, párpados y cirugía ocular de mascotas.",
    summary:
      "Plataforma médica de altísima claridad y confianza suiza. Integra una guía interactiva de triaje ocular (urgencia inmediata vs consulta programada + pasos previos), acordeón de procedimientos especializados y reserva por especie.",
    designStyle: "Diario Clínico Veterinario (Foto Izquierda)",
    designChoice:
      "Cero cápsulas esmeriladas ni degradados irreales: papel salvia suave (#EEF3F0), blanco puro (#FFFFFF), verde petróleo profundo (#0F3D3E), terracota puntual (#C2593F) para urgencias y retrato limpio a la izquierda con Newsreader.",
    planning: [
      {
        phase: "01",
        title: "Diagnóstico",
        detail: "Cuando una mascota tiene un problema ocular, el dueño necesita saber en 10 segundos si es una emergencia o puede esperar cita.",
      },
      {
        phase: "02",
        title: "Arquitectura",
        detail: "Franja superior de urgencias, portada foto-izquierda limpia, asistente de triaje ocular, procedimientos, salas por especie, derivaciones y FAQ.",
      },
      {
        phase: "03",
        title: "Interacción",
        detail: "Triaje guiado por especie y síntoma con recomendación clínica, qué hacer/evitar y transferencia directa al formulario de evaluación.",
      },
      {
        phase: "04",
        title: "Conversión",
        detail: "Derivación ordenada a urgencia o cita programada evitando saturar la línea telefónica con dudas frecuentes.",
      },
    ],
    palette: [
      { name: "Salvia Suave", hex: "#EEF3F0" },
      { name: "Petróleo Bosque", hex: "#0F3D3E" },
      { name: "Terracota Triaje", hex: "#C2593F" },
      { name: "Filete Clínico", hex: "#CEDAD3" },
    ],
    fonts: { display: "Newsreader", body: "DM Sans", mono: "JetBrains Mono" },
    interactiveHighlights: [
      "Guía interactiva de triaje ocular por especie (urgencia vs consulta)",
      "Ledger de cirugías, salas de bajo estrés y protocolo de derivación",
      "Solicitud de evaluación con código OC y checklist pre-visita",
    ],
    heroImage: "/images/projects/ocuvet-oftalmologia.webp",
    previewImage: "/images/previews/ocuvet-oftalmologia.webp",
    designTags: ["Diario Clínico", "Foto Izquierda", "Triaje Real"],
  },
  {
    slug: "dentive-dental-boutique",
    index: "14",
    name: "Dentive Dental Boutique",
    sector: "Odontología Estética & Digital 3D",
    category: "Salud & Bienestar",
    location: "Miraflores & San Isidro, Lima",
    realContext: "Clínica boutique enfocada en diseño de sonrisa digital, ortodoncia invisible y carillas.",
    summary:
      "Editorial de lujo silencioso que reduce la ansiedad dental. Ofrece un explorador interactivo de línea de tiempo de tratamientos (fases, sesiones y duración), selector de preferencias de comodidad del paciente y reserva de diagnóstico 3D.",
    designStyle: "Clínica Escandinava Travertino & Porcelana",
    designChoice:
      "Descarté el HUD oscuro y el cian neón para diseñar un entorno de calma arquitectónica real: travertino cálido (#EDEAE4), porcelana (#FFFFFF), carbón pizarra (#1E252B), salvia titanio (#4A6B65) y fotografía amplia de sala sin artificios.",
    planning: [
      {
        phase: "01",
        title: "Diagnóstico",
        detail: "El paciente de estética dental quiere saber cómo será el proceso sin sorpresas, cuántas citas tomará y cómo se controla la incomodidad.",
      },
      {
        phase: "02",
        title: "Arquitectura",
        detail: "Declaración editorial centrada sobre sala panorámica, recorrido de primera visita, especialidades por pestaña, protocolo de confort, equipo, FAQ y agenda.",
      },
      {
        phase: "03",
        title: "Interacción",
        detail: "Selector de 5 especialidades que prellena la agenda, perfil de comodidad personalizable para pacientes ansiosos y cita confirmada por sede.",
      },
      {
        phase: "04",
        title: "Conversión",
        detail: "La cita llega al equipo clínico de Miraflores o San Isidro con las preferencias de confort del paciente ya registradas desde la web.",
      },
    ],
    palette: [
      { name: "Travertino Cálido", hex: "#EDEAE4" },
      { name: "Porcelana", hex: "#FFFFFF" },
      { name: "Pizarra Carbón", hex: "#1E252B" },
      { name: "Salvia Titanio", hex: "#4A6B65" },
    ],
    fonts: { display: "Instrument Serif", body: "DM Sans", mono: "JetBrains Mono" },
    interactiveHighlights: [
      "Recorrido de primera visita y 5 especialidades clínicas interactivas",
      "Selector de preferencias de comodidad para pacientes ansiosos",
      "Agenda de diagnóstico 3D para Miraflores y San Isidro",
    ],
    heroImage: "/images/projects/dentive-dental-boutique.webp",
    previewImage: "/images/previews/dentive-dental-boutique.webp",
    designTags: ["Travertino Cálido", "Porcelana Plana", "Baja Ansiedad"],
  },
  {
    slug: "ebanisteria-el-arte",
    index: "15",
    name: "Ebanistería El Arte",
    sector: "Ebanistería Fina & Restauración",
    category: "Oficios & Comercio",
    location: "Jr. Santa Rosa, Barranco",
    realContext: "Taller tradicional dedicado al diseño de muebles a medida, tallado fino y restauración en madera maciza.",
    summary:
      "Monografía de oficio en madera peruana. Integra un cotizador real de mobiliario a medida (tipo de mueble, especie de madera como Nogal/Cedro/Shihuahuaco/Tornillo, acabado y dimensiones) y comparador interactivo de restauración.",
    designStyle: "Atelier de Dibujo Técnico & Maderas Peruanas",
    designChoice:
      "Separé el taller de las estéticas oscuras usando papel lino de plano (#F2ECE1), nogal crudo (#2B1D14), cedro terracota (#9A4B2A) y un muestrario interactivo de 4 maderas peruanas junto al banco de trabajo.",
    planning: [
      {
        phase: "01",
        title: "Diagnóstico",
        detail: "El cliente que busca un mueble en madera maciza no entiende de rangos de inversión ni tiempos de curado y ensamblaje artesanal.",
      },
      {
        phase: "02",
        title: "Arquitectura",
        detail: "Masthead en nogal + banco 8/4 con muestrario vivo, láminas de ensamble, plano técnico configurador, restauración antes/después, proceso y showroom.",
      },
      {
        phase: "03",
        title: "Interacción",
        detail: "Selector de 4 maderas peruanas conectado al cotizador, plano SVG en tinta técnica y deslizador fotográfico real de restauración.",
      },
      {
        phase: "04",
        title: "Conversión",
        detail: "Entrega de ficha preliminar clara para coordinar visita técnica o envío de medidas desde cualquier distrito de Lima.",
      },
    ],
    palette: [
      { name: "Lino Técnico", hex: "#F2ECE1" },
      { name: "Nogal Crudo", hex: "#2B1D14" },
      { name: "Cedro Terracota", hex: "#9A4B2A" },
      { name: "Tinta Técnica", hex: "#1C1815" },
    ],
    fonts: { display: "Fraunces", body: "DM Sans", mono: "JetBrains Mono" },
    interactiveHighlights: [
      "Muestrario vivo de 4 maderas peruanas conectado al cotizador",
      "Plano técnico SVG con control deslizante de dimensiones en cm",
      "Comparador fotográfico real de restauración (Antes / Después)",
    ],
    heroImage: "/images/projects/ebanisteria-el-arte.webp",
    previewImage: "/images/previews/ebanisteria-el-arte.webp",
    designTags: ["Lino Técnico", "Maderas Peruanas", "Antes / Después"],
  },
  {
    slug: "connect-barranco-edifica",
    index: "16",
    name: "Connect Barranco",
    sector: "Venta de Departamentos · Edifica",
    category: "Inmobiliaria & Ocio",
    location: "Av. Almirante Grau 1350, Barranco",
    realContext: "Proyecto residencial real de Edifica con unidades de 1 a 3 dormitorios desde 36 m² y 7 áreas comunes.",
    summary:
      "Experiencia inmobiliaria interactiva inspirada en lusion.co con menú dinámico a pantalla completa, vista previa viva por sección, torre 3D proyectada en canvas reactiva al piso seleccionado, simulador hipotecario en soles/dólares y agenda de visita.",
    designStyle: "Interactivo Espacial 3D (Piedra Caliza)",
    designChoice:
      "Conservo la navegación cinética y el menú fullscreen morfológico, ahora sobre piedra caliza arquitectónica plana (#F2F3F5), blanco puro (#FFFFFF), cobalto estructural (#1D39F6) y Plus Jakarta Sans limpia — cero brillos ni degradados.",
    planning: [
      {
        phase: "01",
        title: "Diagnóstico",
        detail: "El comprador joven o inversionista necesita explorar vistas, tipologías y cuota mensual antes de pisar la sala de ventas.",
      },
      {
        phase: "02",
        title: "Arquitectura",
        detail: "Cabecera mínima en cápsula sólida + menú overlay de pantalla completa + torre 3D arquitectónica por pisos + explorador de áreas comunes reales.",
      },
      {
        phase: "03",
        title: "Interacción",
        detail: "Canvas 3D plano reactivo al puntero/piso, selector de 1 a 3 dormitorios, simulador hipotecario (BCP, BBVA, Interbank, Scotiabank) y agenda de visita.",
      },
      {
        phase: "04",
        title: "Conversión",
        detail: "Cita confirmada con código de visita (EDB-1350) para Av. Almirante Grau 1350 llevando la cuota y tipología precalculadas.",
      },
    ],
    palette: [
      { name: "Caliza Clara", hex: "#F2F3F5" },
      { name: "Cobalto Sólido", hex: "#1D39F6" },
      { name: "Obsidiana", hex: "#0E1117" },
      { name: "Filete Técnico", hex: "#D8DCE3" },
    ],
    fonts: { display: "Plus Jakarta Sans", body: "DM Sans", mono: "JetBrains Mono" },
    interactiveHighlights: [
      "Menú dinámico pantalla completa con vista previa en vivo estilo Lusion",
      "Torre arquitectónica 3D en canvas reactiva al cursor y al piso",
      "Simulador hipotecario en S/ y USD con bancos peruanos referenciales",
    ],
    heroImage: "/images/projects/connect-barranco-edifica.webp",
    previewImage: "/images/previews/connect-barranco-edifica.webp",
    designTags: ["Estilo Lusion", "Torre 3D Canvas", "Simulador Hipotecario"],
  },
  {
    slug: "boxiss-karaoke-miraflores",
    index: "17",
    name: "Boxiss Karaoke",
    sector: "Boxes Privados de Karaoke",
    category: "Inmobiliaria & Ocio",
    location: "Av. José Pardo 610 & Óvalo Miraflores",
    realContext: "Espacios acústicos privados en Miraflores alquilables por hora, con YouTube sin anuncios e ingreso de snacks.",
    summary:
      "Plataforma nocturna audio-visual inspirada en lusion.co con menú dinámico de pantalla completa, esfera/ondas acústicas 3D reactivas al cursor y al audio, selector de iluminación del box, cola interactiva de canciones y reserva por sede y duración.",
    designStyle: "Estudio Nocturno Audio-Visual 3D (Plano)",
    designChoice:
      "Eliminé el neón borroso y la tipografía comprimida para construir una cabina nocturna panorámica y legible: carbón mate (#0D0D0F), pizarra (#16161A), tiza (#F6F5F0), bermellón sólido (#FF3B30) y Space Grotesk ancha con esfera 3D vectorial plana.",
    planning: [
      {
        phase: "01",
        title: "Diagnóstico",
        detail: "Quien reserva un karaoke privado quiere saber en segundos qué box cabe para su grupo, cuánto cuesta por hora y si puede llevar torta o snacks.",
      },
      {
        phase: "02",
        title: "Arquitectura",
        detail: "Escena panorámica de ancho completo con cápsula sólida, menú fullscreen cinético, 4 formatos de box, 2 sedes, FAQ y reserva por hora.",
      },
      {
        phase: "03",
        title: "Interacción",
        detail: "Esfera acústica 3D vectorial con 4 acentos sólidos (Tokyo Red, Miraflores Amber, Studio Cobalt, Seoul Chalk), audio opcional, cola de canciones y cotizador.",
      },
      {
        phase: "04",
        title: "Conversión",
        detail: "Reserva lista para WhatsApp con código BOX-MIR-610, tarifa fija en feriados y notas de snacks/bebidas incluidas.",
      },
    ],
    palette: [
      { name: "Carbón Mate", hex: "#0D0D0F" },
      { name: "Pizarra Sala", hex: "#16161A" },
      { name: "Bermellón Tokyo", hex: "#FF3B30" },
      { name: "Tiza Pura", hex: "#F6F5F0" },
    ],
    fonts: { display: "Space Grotesk", body: "DM Sans", mono: "JetBrains Mono" },
    interactiveHighlights: [
      "Video panorámico de sala, esfera 3D acústica y barras de ecualizador en vivo",
      "Menú dinámico Lusion con 4 acentos de iluminación por box",
      "Cola de canciones y cotizador de boxes por sede, capacidad y horas",
    ],
    heroImage: "/images/projects/boxiss-karaoke-miraflores.webp",
    previewImage: "/images/previews/boxiss-karaoke-miraflores.webp",
    designTags: ["Estilo Lusion", "Video & EQ 3D", "Reserva de Boxes"],
  },
];

export function getProjectBySlug(slug: string): ProjectItem | undefined {
  return PROJECTS.find((p) => p.slug === slug);
}

export function getAdjacentProjects(slug: string): {
  prev: ProjectItem;
  next: ProjectItem;
} {
  const idx = PROJECTS.findIndex((p) => p.slug === slug);
  const safeIdx = idx === -1 ? 0 : idx;
  return {
    prev: PROJECTS[(safeIdx - 1 + PROJECTS.length) % PROJECTS.length],
    next: PROJECTS[(safeIdx + 1) % PROJECTS.length],
  };
}
