export type ProjectCategory =
  | "Gastronomía"
  | "Oficios & Comercio"
  | "Cultura & Diseño"
  | "Salud & Bienestar"
  | "Servicios Técnicos";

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
    designStyle: "Editorial Nocturno de Alto Contraste",
    designChoice:
      "Elegí un carbón mate (#141414) con tipografía serif itálica de aire clásico (Instrument Serif + Cormorant) en lugar de la clásica estética barber con neones rojos y azules. La fotografía en penumbra y las líneas de 1px transmiten privacidad, precisión artesanal y el carácter exclusivo de un estudio con cita previa.",
    planning: [
      {
        phase: "01",
        title: "Diagnóstico",
        detail: "Una barbería privada compite por confianza y experiencia, no por volumen. Un sitio saturado espanta al cliente ejecutivo y de visagismo.",
      },
      {
        phase: "02",
        title: "Arquitectura",
        detail: "Portada dramática con acceso directo a reserva, carta de rituales sin ruido visual, galería filtrable de acabados y módulo de citas paso a paso.",
      },
      {
        phase: "03",
        title: "Interacción",
        detail: "Selector de servicio + asesoría de visagismo, filtro de estilos (Clásico / Fade / Barba), elección de barbero y ticket digital al confirmar.",
      },
      {
        phase: "04",
        title: "Conversión",
        detail: "Reserva clara en menos de 40 segundos con resumen de duración, inversión en soles y dirección exacta junto al Parque Castilla.",
      },
    ],
    palette: [
      { name: "Carbón Mate", hex: "#141414" },
      { name: "Hueso Tibio", hex: "#F2EFE9" },
      { name: "Latón Envejecido", hex: "#B08D57" },
      { name: "Pizarra", hex: "#2A2927" },
    ],
    fonts: { display: "Instrument Serif", body: "DM Sans", mono: "JetBrains Mono" },
    interactiveHighlights: [
      "Selector de servicio y cálculo de duración/tarifa",
      "Agenda por barbero, fecha y bloque horario con ticket de confirmación",
      "Galería filtrable por tipo de corte y ritual de barba",
    ],
    heroImage: "/images/projects/cirujanos-barber-studio.webp",
    previewImage: "/images/previews/cirujanos-barber-studio.webp",
    featuredInHero: "center",
    designTags: ["Editorial Oscuro", "Serif Itálica", "Cero Neón"],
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
    designStyle: "Prensa Heritage de Tostaduría",
    designChoice:
      "En vez de una cafetería genérica oscura con iconos de taza, combiné papel crema de archivo (#F4EDE1), espresso tostado profundo y acento cobre tostador con tipografía Playfair Display y fichas técnicas en JetBrains Mono, recordando las etiquetas de sacos de yute.",
    planning: [
      {
        phase: "01",
        title: "Diagnóstico",
        detail: "El cliente de café de especialidad busca trazabilidad (altura, proceso, notas) y una guía práctica para preparar bien el grano en casa.",
      },
      {
        phase: "02",
        title: "Arquitectura",
        detail: "Portada de herencia desde 1958, atlas interactivo de 3 regiones cafetaleras, laboratorio de extracción funcional y vitrina de bolsas.",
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
      { name: "Crema Archivo", hex: "#F4EDE1" },
      { name: "Espresso 1958", hex: "#231914" },
      { name: "Cobre Tostado", hex: "#9E5329" },
      { name: "Verde Pergamino", hex: "#4D5E4C" },
    ],
    fonts: { display: "Playfair Display", body: "DM Sans", mono: "JetBrains Mono" },
    interactiveHighlights: [
      "Explorador sensorial de granos (Cajamarca, Junín, Villa Rica)",
      "Calculadora de ratio y cronómetro real de extracción",
      "Selector de peso y tipo de molienda con resumen de pedido",
    ],
    heroImage: "/images/projects/tostaduria-bisetti.webp",
    previewImage: "/images/previews/tostaduria-bisetti.webp",
    designTags: ["Heritage Press", "Datos Técnicos", "Herramienta Real"],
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
    designStyle: "Almanaque Editorial Cálido",
    designChoice:
      "Construí una paleta de harina sin blanquear (#FBF7EE), costra de trigo dorado y grafito cálido, junto a Newsreader itálica. Los divisores horizontales tipo recetario antiguo sustituyen las tarjetas flotantes con sombra.",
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
      { name: "Harina Cruda", hex: "#FBF7EE" },
      { name: "Corteza Trigo", hex: "#B67332" },
      { name: "Humo Horno", hex: "#2E2620" },
      { name: "Avena Suave", hex: "#EDE4D3" },
    ],
    fonts: { display: "Newsreader", body: "DM Sans", mono: "JetBrains Mono" },
    interactiveHighlights: [
      "Cronograma interactivo 'Horneado del día' por franja horaria",
      "Carta filtrable con etiquetas de dieta y fermentación",
      "Canasta deslizable de recojo con selección de sede",
    ],
    heroImage: "/images/projects/el-pan-de-la-chola.webp",
    previewImage: "/images/previews/el-pan-de-la-chola.webp",
    designTags: ["Almanaque", "Tipografía Editorial", "Sin Sombras"],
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
    designStyle: "Impreso Literario de Archivo",
    designChoice:
      "Inspirado en suplementos culturales impresos y fajas de libros independientes: papel crema ligeramente envejecido (#F6F1E7), tinta negra profunda y un acento carmesí editorial (#9A2A2A) en dosis precisas con Newsreader y Space Grotesk.",
    planning: [
      {
        phase: "01",
        title: "Diagnóstico",
        detail: "El valor de una librería independiente está en la curaduría humana y la agenda cultural, imposibles de replicar por un e-commerce masivo.",
      },
      {
        phase: "02",
        title: "Arquitectura",
        detail: "Cabecera tipo colofón de revista, estantería filtrable con notas de librero, recomendador guiado y agenda cultural de la semana.",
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
      { name: "Papel Libro", hex: "#F6F1E7" },
      { name: "Tinta Imprenta", hex: "#1B1917" },
      { name: "Carmesí Faja", hex: "#9A2A2A" },
      { name: "Ocre Estante", hex: "#C2A178" },
    ],
    fonts: { display: "Newsreader", body: "Plus Jakarta Sans", mono: "JetBrains Mono" },
    interactiveHighlights: [
      "Buscador y filtro instantáneo de títulos curados",
      "Recomendador literario según ánimo y ritmo de lectura",
      "Agenda cultural en Barranco con registro RSVP funcional",
    ],
    heroImage: "/images/projects/libreria-la-rebelde.webp",
    previewImage: "/images/previews/libreria-la-rebelde.webp",
    designTags: ["Archivo Literario", "Curaduría Humana", "Carmesí Tinta"],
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
    designStyle: "Retícula Arquitectónica Monocromática",
    designChoice:
      "Inspirado en monografías de arquitectura europea y papel vegetal de plano: blanco puro (#FFFFFF), concreto crudo (#E5E5E3) y tinta negra estricta con bordes de 1px y radio 0px. Ningún adorno compite con la geometría espacial.",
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
      { name: "Papel Plano", hex: "#FFFFFF" },
      { name: "Concreto Visto", hex: "#E5E5E3" },
      { name: "Grafito Estructural", hex: "#111111" },
      { name: "Cota Gris", hex: "#6B6B68" },
    ],
    fonts: { display: "Space Grotesk", body: "DM Sans", mono: "JetBrains Mono" },
    interactiveHighlights: [
      "Archivo de obras filtrable por tipología arquitectónica",
      "Inspector modal con ficha técnica y esquema de planta SVG",
      "Formulario de brief estructurado para nuevos encargos",
    ],
    heroImage: "/images/projects/vertice-arquitectos.webp",
    previewImage: "/images/previews/vertice-arquitectos.webp",
    designTags: ["Swiss Grid", "0px Radio", "Monocromía"],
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
    designStyle: "Afiche Vernáculo Costeño",
    designChoice:
      "Rechacé el look oscuro de restaurante de lujo porque contradice el espíritu alegre de Barranco. Usé blanco cal de casona, azul Pacífico intenso (#1B4965), amarillo ají limo (#E09F3E) y titulares rotundos con Archivo Black.",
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
      { name: "Cal Barranco", hex: "#FAF6EE" },
      { name: "Azul Pacífico", hex: "#1B4965" },
      { name: "Ají Limo", hex: "#E09F3E" },
      { name: "Rocoto", hex: "#B23A2E" },
    ],
    fonts: { display: "Archivo Black", body: "Plus Jakarta Sans", mono: "JetBrains Mono" },
    interactiveHighlights: [
      "Carta marina filtrable por categoría y nivel de picor",
      "Calculadora 'Arma tu mesa criolla' con división por persona",
      "Registro rápido en lista de espera para Calle Génova",
    ],
    heroImage: "/images/projects/la-canta-rana.webp",
    previewImage: "/images/previews/la-canta-rana.webp",
    designTags: ["Cartel Vernáculo", "Tipografía Pesada", "Color Local"],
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
    designStyle: "Precisión Clínica Suiza",
    designChoice:
      "En salud veterinaria la ansiedad del tutor es real: nada de fondos oscuros ni colores estridentes. Diseñé un sistema sereno en blanco clínico (#F9FAF8), azul petróleo médico (#154C5E), tipografía DM Sans muy legible y jerarquía directa.",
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
      { name: "Blanco Clínico", hex: "#F9FAF8" },
      { name: "Petróleo Médico", hex: "#154C5E" },
      { name: "Salvia Calma", hex: "#E4ECEB" },
      { name: "Ámbar Alerta", hex: "#B85D19" },
    ],
    fonts: { display: "DM Sans", body: "Plus Jakarta Sans", mono: "JetBrains Mono" },
    interactiveHighlights: [
      "Guía interactiva de triaje ocular (urgencia vs consulta)",
      "Acordeón claro de cirugías y estudios diagnósticos",
      "Solicitud de evaluación según especie (perro / gato / exótico)",
    ],
    heroImage: "/images/projects/ocuvet-oftalmologia.webp",
    previewImage: "/images/previews/ocuvet-oftalmologia.webp",
    designTags: ["Clínico Suizo", "Alta Legibilidad", "UX Empático"],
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
    designStyle: "Editorial de Lujo Silencioso",
    designChoice:
      "Reemplacé las clásicas sonrisas de banco de imágenes y el azul hospitalario frío por travertino (#F4F1EC), verde olivo ceniza y tipografía Instrument Serif. La calma visual funciona como parte real de la experiencia clínica.",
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
      { name: "Travertino", hex: "#F4F1EC" },
      { name: "Olivo Ceniza", hex: "#3D423A" },
      { name: "Champán Piedra", hex: "#B9A891" },
      { name: "Grafito Suave", hex: "#21211E" },
    ],
    fonts: { display: "Instrument Serif", body: "Plus Jakarta Sans" },
    interactiveHighlights: [
      "Cronograma interactivo de tratamientos (sesiones y fases)",
      "Selector de preferencias de comodidad para pacientes ansiosos",
      "Agenda de evaluación digital 3D con resumen personalizado",
    ],
    heroImage: "/images/projects/dentive-dental-boutique.webp",
    previewImage: "/images/previews/dentive-dental-boutique.webp",
    designTags: ["Lujo Silencioso", "Travertino", "Sin Stock Frío"],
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
    designStyle: "Monografía de Oficio en Madera",
    designChoice:
      "Pensada como un catálogo encuadernado en lino y nogal: fondo marfil cálido (#F3EFE6), caoba profunda (#3B2418), detalles en verde bosque de taller y Cormorant Garamond combinada con especificaciones numéricas en JetBrains Mono.",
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
      { name: "Marfil Taller", hex: "#F3EFE6" },
      { name: "Nogal Peruano", hex: "#3B2418" },
      { name: "Verde Taller", hex: "#2F3E34" },
      { name: "Barniz Miel", hex: "#9C6B3B" },
    ],
    fonts: { display: "Cormorant Garamond", body: "DM Sans", mono: "JetBrains Mono" },
    interactiveHighlights: [
      "Especificador y cotizador de muebles en maderas peruanas reales",
      "Control deslizante de dimensiones con cálculo de S/ y semanas",
      "Comparador interactivo de restauración (Antes / Después)",
    ],
    heroImage: "/images/projects/ebanisteria-el-arte.webp",
    previewImage: "/images/previews/ebanisteria-el-arte.webp",
    designTags: ["Oficio Heritage", "Cotizador Real", "Textura Natural"],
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
