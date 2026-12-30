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
    designStyle: "Minimalismo Monocromático de Galería",
    designChoice:
      "Eliminé dorados, degradados y penumbras artificiales para tratar el estudio como una galería fotográfica en blanco y negro estricto (#FFFFFF, #F4F4F2, #0A0A0A). La tipografía grotesca ligera, las láminas de visagismo monocromáticas y la inversión total B&N en botones transmiten silencio y precisión.",
    planning: [
      {
        phase: "01",
        title: "Diagnóstico",
        detail: "Una barbería privada compite por confianza y experiencia, no por volumen. Un sitio saturado espanta al cliente ejecutivo y de visagismo.",
      },
      {
        phase: "02",
        title: "Arquitectura",
        detail: "Portada asimétrica de galería con fotografía limpia sin velos, carta tabular de rituales con acordeones, láminas de proporción en B&N y reserva paso a paso.",
      },
      {
        phase: "03",
        title: "Interacción",
        detail: "Selector de servicio + asesoría de visagismo, filtro de estilos (Clásico / Fade / Barba), elección de barbero y ticket digital con código de barras monocromático.",
      },
      {
        phase: "04",
        title: "Conversión",
        detail: "Reserva clara en menos de 40 segundos con resumen de duración, inversión en soles y dirección exacta junto al Parque Castilla.",
      },
    ],
    palette: [
      { name: "Blanco Galería", hex: "#FFFFFF" },
      { name: "Piedra Plinto", hex: "#F4F4F2" },
      { name: "Carbón Puro", hex: "#0A0A0A" },
      { name: "Grafito Medio", hex: "#666662" },
    ],
    fonts: { display: "Plus Jakarta Sans", body: "DM Sans", mono: "JetBrains Mono" },
    interactiveHighlights: [
      "Selector de servicio y cálculo de duración/tarifa",
      "Agenda por barbero, fecha y bloque horario con ticket de confirmación",
      "Galería filtrable por tipo de corte y ritual de barba",
    ],
    heroImage: "/images/projects/cirujanos-barber-studio.webp",
    previewImage: "/images/previews/cirujanos-barber-studio.webp",
    featuredInHero: "center",
    designTags: ["Monocromo B&N", "Galería Plana", "Cero Degradados"],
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
    designStyle: "Editorial Botánico Táctil",
    designChoice:
      "Evité el rosa pastel genérico y los corazones de plantilla. Partí de un lino cálido (#F5F0E8), verde salvia apagado y terracota natural con Fraunces en titulares para evocar la textura del papel impreso y la fragilidad real de los pétalos.",
    planning: [
      {
        phase: "01",
        title: "Diagnóstico",
        detail: "Quien encarga flores en Lima necesita visualizar el carácter del ramo, saber si llega hoy mismo y escribir una dedicatoria sin fricciones.",
      },
      {
        phase: "02",
        title: "Arquitectura",
        detail: "Composición asimétrica tipo revista botánica, taller de armado interactivo al centro, catálogo de temporadas y pestañas de cuidado post-entrega.",
      },
      {
        phase: "03",
        title: "Interacción",
        detail: "Configurador en vivo (ocasión, tamaño, paleta floral, tarjeta dedicatoria), pestañas de conservación y confirmación de despacho distrital.",
      },
      {
        phase: "04",
        title: "Conversión",
        detail: "Tarifa transparente en soles según distrito de entrega y franja horaria, reduciendo la ida y vuelta eterna por mensajes.",
      },
    ],
    palette: [
      { name: "Lino Crudo", hex: "#F5F0E8" },
      { name: "Salvia Profunda", hex: "#3F4E42" },
      { name: "Arcilla Rosa", hex: "#C87D6F" },
      { name: "Tierra Umbra", hex: "#2A241E" },
    ],
    fonts: { display: "Fraunces", body: "Plus Jakarta Sans" },
    interactiveHighlights: [
      "Configurador de ramos con cálculo en vivo en S/",
      "Selector de paleta botánica con vista de composición cromática",
      "Guía de cuidado por pestañas y orden express por distrito",
    ],
    heroImage: "/images/projects/alore-diseno-floral.webp",
    previewImage: "/images/previews/alore-diseno-floral.webp",
    featuredInHero: "left",
    designTags: ["Papel Lino", "Editorial Botánico", "Asimetría"],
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
      "Descarté el tablero oscuro con brillos y tarjetas redondeadas para adoptar la quietud del papel washi (#FAF8F4), arena seca (#F1EDE5), tinta sumi (#231F1D) y arcilla tostada (#8B4A2B). El espacio negativo asimétrico, la fotografía sin textos encima y la curva de tueste sobre papel plano devuelven protagonismo al ritual del café.",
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
      "Explorador sensorial de granos (Cajamarca, Junín, Villa Rica)",
      "Calculadora de ratio y cronómetro real de extracción",
      "Selector de peso y tipo de molienda con resumen de pedido",
    ],
    heroImage: "/images/projects/tostaduria-bisetti.webp",
    previewImage: "/images/previews/tostaduria-bisetti.webp",
    designTags: ["Minimalismo Ma", "Papel Washi", "Espacio Negativo"],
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
      "Cronograma interactivo 'Horneado del día' por franja horaria",
      "Carta filtrable con etiquetas de dieta y fermentación",
      "Canasta deslizable de recojo con selección de sede",
    ],
    heroImage: "/images/projects/el-pan-de-la-chola.webp",
    previewImage: "/images/previews/el-pan-de-la-chola.webp",
    designTags: ["Full-Bleed Poster", "Terracota & Mantequilla", "Color Block"],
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
      "Reemplacé los bloques rojos y amarillos por una retícula matemática suiza de 12 columnas sobre papel de archivo (#F8F8F6), tinta objetiva (#121212) y filetes de 1px (#DCDCD8). Un punto rojo señalizador (#B91C1C) marca únicamente folios y filtros activos para que cada libro y título respiren con rigor catalográfico.",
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
      "Explorador comparativo de 4 terroirs peruanos de cacao",
      "Constructor interactivo de vuelo de degustación (3 tabletas)",
      "Reserva de sesión guiada en barra de Barranco",
    ],
    heroImage: "/images/projects/el-cacaotal.webp",
    previewImage: "/images/previews/el-cacaotal.webp",
    designTags: ["Monografía", "Tierra & Cacao", "Gráficos Sensoriales"],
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
      "Archivo de obras filtrable por tipología arquitectónica",
      "Inspector modal con ficha técnica y esquema de planta SVG",
      "Formulario de brief estructurado para nuevos encargos",
    ],
    heroImage: "/images/projects/vertice-arquitectos.webp",
    previewImage: "/images/previews/vertice-arquitectos.webp",
    designTags: ["Split-Screen 50/50", "Ocre Técnico", "Planos SVG"],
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
      "Carta marina filtrable por categoría y nivel de picor",
      "Calculadora 'Arma tu mesa criolla' con división por persona",
      "Registro rápido en lista de espera para Calle Génova",
    ],
    heroImage: "/images/projects/la-canta-rana.webp",
    previewImage: "/images/previews/la-canta-rana.webp",
    designTags: ["Pop Color-Block", "Marquee Costeño", "Bauhaus"],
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
      "Bordes sólidos negros de 2px, concreto magnesia (#EAEAE6), amarillo seguridad de presa (#E4FF1A) en dosis controladas y tipografía Syne + JetBrains Mono. Transmite la honestidad física del muro, el magnesio y la fricción real.",
    planning: [
      {
        phase: "01",
        title: "Diagnóstico",
        detail: "El principiante necesita perder el miedo a su primera clase y el escalador frecuente quiere saber qué grados, horarios y pases existen.",
      },
      {
        phase: "02",
        title: "Arquitectura",
        detail: "Titular de impacto con acceso al Campo de Marte, mapa interactivo de inclinaciones del muro, grilla semanal de clases y calculador de pases.",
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
      { name: "Magnesia Concreto", hex: "#EAEAE6" },
      { name: "Tinta Presa", hex: "#0F0F0F" },
      { name: "Verde Presa", hex: "#D9F93B" },
      { name: "Naranja Bloque", hex: "#FF5A1F" },
    ],
    fonts: { display: "Syne", body: "DM Sans", mono: "JetBrains Mono" },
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
    designStyle: "Zine Analógico de Funda de Vinilo",
    designChoice:
      "Inspirado en catálogos de sellos independientes de los años 70/80: negro vinilo (#11100E), papel kraft de funda, naranja ámbar de válvula y tipografía Syne + JetBrains Mono con números de catálogo (DE-001).",
    planning: [
      {
        phase: "01",
        title: "Diagnóstico",
        detail: "El coleccionista compra por edición, prensado y atmósfera sonora; un listado frío sin contexto ni escucha pierde toda la magia.",
      },
      {
        phase: "02",
        title: "Arquitectura",
        detail: "Escaparate de tornamesa activo desde el inicio, batea catalogada con filtros de época y género, y carrito lateral de discos.",
      },
      {
        phase: "03",
        title: "Interacción",
        detail: "Reproductor funcional (Web Audio API sin archivos pesados) con vinilo giratorio, cambio de pista, barra de progreso y filtros de catálogo.",
      },
      {
        phase: "04",
        title: "Conversión",
        detail: "Reserva de tirajes numerados con aviso claro de stock limitado y entrega en Barranco o envíos nacionales.",
      },
    ],
    palette: [
      { name: "Vinilo Negro", hex: "#11100E" },
      { name: "Cartón Kraft", hex: "#E6DAC3" },
      { name: "Ámbar Válvula", hex: "#D96B27" },
      { name: "Oxido Disco", hex: "#2A2622" },
    ],
    fonts: { display: "Syne", body: "Plus Jakarta Sans", mono: "JetBrains Mono" },
    interactiveHighlights: [
      "Tornamesa interactiva con audio lo-fi real (Web Audio API)",
      "Batea filtrable y buscable por género y edición peruana",
      "Carrito deslizable de LPs con cálculo de envío",
    ],
    heroImage: "/images/projects/discos-eternos.webp",
    previewImage: "/images/previews/discos-eternos.webp",
    designTags: ["Zine Analógico", "Web Audio Real", "Cultura Vinyl"],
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
    designStyle: "Spatial Glass & Medical Bento OS",
    designChoice:
      "Interfaz espacial luminosa con gradiente ártico (#EAF4F7 → #D6EBF0), tarjetas esmeriladas con blur real, dock flotante superior en cápsula y chips de estado clínico en menta (#10B981) y teal (#0B6E7D). Transmite precisión moderna sin frialdad hospitalaria.",
    planning: [
      {
        phase: "01",
        title: "Diagnóstico",
        detail: "Cuando una mascota tiene un problema ocular, el dueño necesita saber en 10 segundos si es una emergencia o puede esperar cita.",
      },
      {
        phase: "02",
        title: "Arquitectura",
        detail: "Apertura tranquila con foto cálida, asistente de triaje ocular inmediato, ficha clara de especialidades y formulario médico por especie.",
      },
      {
        phase: "03",
        title: "Interacción",
        detail: "Triaje guiado por síntoma (opacidad, enrojecimiento, parpadeo, golpe) con recomendación clínica y preparación de visita, más acordeones.",
      },
      {
        phase: "04",
        title: "Conversión",
        detail: "Derivación ordenada a urgencia o cita programada evitando saturar la línea telefónica con dudas frecuentes.",
      },
    ],
    palette: [
      { name: "Cielo Ártico", hex: "#EAF4F7" },
      { name: "Teal Clínico", hex: "#0B6E7D" },
      { name: "Menta Activa", hex: "#10B981" },
      { name: "Ámbar Triaje", hex: "#D97706" },
    ],
    fonts: { display: "DM Sans", body: "Plus Jakarta Sans", mono: "JetBrains Mono" },
    interactiveHighlights: [
      "Guía interactiva de triaje ocular (urgencia vs consulta)",
      "Acordeón claro de cirugías y estudios diagnósticos",
      "Solicitud de evaluación según especie (perro / gato / exótico)",
    ],
    heroImage: "/images/projects/ocuvet-oftalmologia.webp",
    previewImage: "/images/previews/ocuvet-oftalmologia.webp",
    designTags: ["Spatial Glass", "Medical Bento", "Dock Flotante"],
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
    designStyle: "Dark Obsidian & Chrome 3D Clinical Tech",
    designChoice:
      "Reinterpreté la odontología digital 3D como una consola de alta precisión en pizarra nocturna (#090E14), vidrio oscuro, cromo satinado y acento láser cian-hielo (#5CE1E6), con línea de escaneo 3D animada y riel luminoso de fases clínicas.",
    planning: [
      {
        phase: "01",
        title: "Diagnóstico",
        detail: "El paciente de estética dental quiere saber cómo será el proceso sin sorpresas, cuántas citas tomará y cómo se controla la incomodidad.",
      },
      {
        phase: "02",
        title: "Arquitectura",
        detail: "Espacio sereno con fotografía arquitectónica de sala, selector de tratamiento con cronograma real, preferencias de calma y agenda 3D.",
      },
      {
        phase: "03",
        title: "Interacción",
        detail: "Selector de plan (Diseño Digital / Ortodoncia Invisible / Carillas) con pasos y tiempos reales, más perfil de comodidad personalizable.",
      },
      {
        phase: "04",
        title: "Conversión",
        detail: "La cita llega al equipo clínico con las preferencias de confort del paciente ya registradas desde la web.",
      },
    ],
    palette: [
      { name: "Pizarra Nocturna", hex: "#090E14" },
      { name: "Consola Oscura", hex: "#111923" },
      { name: "Cian Láser", hex: "#5CE1E6" },
      { name: "Plata Cromo", hex: "#E8F0F7" },
    ],
    fonts: { display: "Space Grotesk", body: "DM Sans", mono: "JetBrains Mono" },
    interactiveHighlights: [
      "Cronograma interactivo de tratamientos (sesiones y fases)",
      "Selector de preferencias de comodidad para pacientes ansiosos",
      "Agenda de evaluación digital 3D con resumen personalizado",
    ],
    heroImage: "/images/projects/dentive-dental-boutique.webp",
    previewImage: "/images/previews/dentive-dental-boutique.webp",
    designTags: ["Dark 3D Tech", "Escaneo Cian", "Consola UI"],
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
    designStyle: "Atelier Museográfico Esmeralda & Nogal",
    designChoice:
      "Llevé el taller a una galería oscura en verde bosque profundo (#16261F), paneles de nogal oscuro (#261810) y filetes de latón champán (#D4B07A). El plano CAD técnico SVG y el comparador fotográfico antes/después destacan como piezas de exposición.",
    planning: [
      {
        phase: "01",
        title: "Diagnóstico",
        detail: "El cliente que busca un mueble en madera maciza no entiende de rangos de inversión ni tiempos de curado y ensamblaje artesanal.",
      },
      {
        phase: "02",
        title: "Arquitectura",
        detail: "Presentación de taller en Barranco, especificador interactivo con maderas peruanas reales, módulo de restauración antes/después y agenda.",
      },
      {
        phase: "03",
        title: "Interacción",
        detail: "Cotizador por mueble/especie/acabado + control deslizante de largo en cm (calcula S/ y semanas) y deslizador interactivo de restauración.",
      },
      {
        phase: "04",
        title: "Conversión",
        detail: "Entrega de ficha preliminar clara para coordinar visita técnica o envío de medidas desde cualquier distrito de Lima.",
      },
    ],
    palette: [
      { name: "Verde Bosque", hex: "#16261F" },
      { name: "Nogal Oscuro", hex: "#261810" },
      { name: "Latón Champán", hex: "#D4B07A" },
      { name: "Marfil Galería", hex: "#F3EFE6" },
    ],
    fonts: { display: "Cormorant Garamond", body: "DM Sans", mono: "JetBrains Mono" },
    interactiveHighlights: [
      "Especificador y cotizador de muebles en maderas peruanas reales",
      "Control deslizante de dimensiones con cálculo de S/ y semanas",
      "Comparador interactivo de restauración (Antes / Después)",
    ],
    heroImage: "/images/projects/ebanisteria-el-arte.webp",
    previewImage: "/images/previews/ebanisteria-el-arte.webp",
    designTags: ["Esmeralda Oscuro", "Latón Fino", "Antes / Después"],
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
    designStyle: "Interactivo Espacial 3D (estilo Lusion)",
    designChoice:
      "Tomé la gramática cinética de lusion.co: cabecera flotante en cápsula con pulso de audio opcional, botón morfológico MENÚ ↔ CERRAR con vista previa interactiva en vivo, apertura en alabastro-lavanda (#EAEBF2) con cobalto eléctrico (#1D39F6) y canvas espacial 60fps.",
    planning: [
      {
        phase: "01",
        title: "Diagnóstico",
        detail: "El comprador joven o inversionista necesita explorar vistas, tipologías y cuota mensual antes de pisar la sala de ventas.",
      },
      {
        phase: "02",
        title: "Arquitectura",
        detail: "Cabecera mínima tipo cápsula + menú overlay de pantalla completa + torre 3D interactiva por pisos + explorador de áreas comunes reales.",
      },
      {
        phase: "03",
        title: "Interacción",
        detail: "Canvas 3D reactivo al puntero/piso, selector de 1 a 3 dormitorios, simulador hipotecario (BCP, BBVA, Interbank, Scotiabank) y agenda de visita.",
      },
      {
        phase: "04",
        title: "Conversión",
        detail: "Cita confirmada con código de visita (EDB-1350) para Av. Almirante Grau 1350 llevando la cuota y tipología precalculadas.",
      },
    ],
    palette: [
      { name: "Alabastro Lavanda", hex: "#EAEBF2" },
      { name: "Cobalto Eléctrico", hex: "#1D39F6" },
      { name: "Obsidiana Torre", hex: "#0B0D14" },
      { name: "Platino", hex: "#F4F5FA" },
    ],
    fonts: { display: "Syne", body: "DM Sans", mono: "JetBrains Mono" },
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
    designStyle: "Nocturno Audio-Visual 3D (estilo Lusion)",
    designChoice:
      "Inspirado en la energía interactiva de lusion.co: negro medianoche (#07070C), cromo líquido, índigo (#6346FF), magenta (#FF2E88) y cian (#00F0FF), con menú dinámico que cambia el mood lumínico en tiempo real y síntesis Web Audio opcional.",
    planning: [
      {
        phase: "01",
        title: "Diagnóstico",
        detail: "Quien reserva un karaoke privado quiere saber en segundos qué box cabe para su grupo, cuánto cuesta por hora y si puede llevar torta o snacks.",
      },
      {
        phase: "02",
        title: "Arquitectura",
        detail: "Escena nocturna reactiva con controles cápsula, menú fullscreen cinético, selector de 4 tamaños de box y pre-carga de playlist.",
      },
      {
        phase: "03",
        title: "Interacción",
        detail: "Canvas 3D acústico con 4 modos de luz (Neon Tokyo, Sunset, Velvet, K-Pop), audio opcional, cola de canciones y cotizador por sede/horas.",
      },
      {
        phase: "04",
        title: "Conversión",
        detail: "Reserva lista para WhatsApp con código BOX-MIR-610, tarifa fija en feriados y notas de snacks/bebidas incluidas.",
      },
    ],
    palette: [
      { name: "Medianoche Stage", hex: "#07070C" },
      { name: "Índigo Eléctrico", hex: "#6346FF" },
      { name: "Magenta Láser", hex: "#FF2E88" },
      { name: "Cian Acústico", hex: "#00F0FF" },
    ],
    fonts: { display: "Syne", body: "DM Sans", mono: "JetBrains Mono" },
    interactiveHighlights: [
      "Menú dinámico Lusion con cambio de mood y ecualizador en vivo",
      "Canvas 3D de ondas acústicas reactivo al puntero y audio opcional",
      "Cola de canciones y cotizador de boxes por sede, capacidad y horas",
    ],
    heroImage: "/images/projects/boxiss-karaoke-miraflores.webp",
    previewImage: "/images/previews/boxiss-karaoke-miraflores.webp",
    designTags: ["Estilo Lusion", "Audio-Visual 3D", "Reserva de Boxes"],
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
