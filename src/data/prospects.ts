export interface ProspectFinding {
  title: string;
  detail: string;
}

export interface ProspectPaletteSwatch {
  name: string;
  hex: string;
}

export interface ProspectItem {
  id: string;
  index: string;
  slug: string;
  name: string;
  shortName: string;
  district: string;
  sector: string;
  websiteUrl: string;
  email: string;
  altEmail?: string;
  phone: string;
  address: string;
  schedule: string;
  services: string[];
  summary: string;
  designReference: string;
  designRationale: string;
  interactiveFeature: string;
  findings: ProspectFinding[];
  palette: ProspectPaletteSwatch[];
  fonts: {
    display: string;
    body: string;
    mono?: string;
  };
  heroImage: string;
  previewImage: string;
  livePath: string;
  liveUrl: string;
  emailSubject: string;
  emailBody: string;
  docPath: string;
}

const BASE_URL = "https://portafolio-alexander-theta.vercel.app";

export const PROSPECTS: ProspectItem[] = [
  {
    id: "P01",
    index: "01",
    slug: "climedent",
    name: "Climedent",
    shortName: "Climedent",
    district: "Lince",
    sector: "Salud dental",
    websiteUrl: "https://clinicadentallince.com",
    email: "citasclimedent@gmail.com",
    phone: "992 843 591 / 992 842 591",
    address: "Jr. Francisco Lazo 1885, Lince",
    schedule: "Atención previa cita en Lince",
    services: [
      "Rehabilitación oral",
      "Coronas y carillas",
      "Prótesis dentales",
      "Blanqueamiento dental",
      "Resinas estéticas",
      "Implantes dentales",
      "Profilaxis y limpieza",
      "Endodoncia",
      "Extracciones",
      "Periodoncia",
      "Odontopediatría",
      "Ortodoncia y brackets",
    ],
    summary:
      "Clínica odontológica en el corazón de Lince con un catálogo amplio que cubre desde prevención y odontopediatría hasta rehabilitación oral e implantes.",
    designReference: "Clínica Cobalt & Cyan en Video (VOUS Church + Moon UltraLight)",
    designRationale:
      "Rescata la identidad real de Climedent (azul cobalto #0164B3, cian #1DC1DD y su logotipo oficial), combinando video en portada, selector visual de especialidades con fotografías clínicas reales y un lienzo interactivo que ordena las 12 áreas de atención.",
    interactiveFeature:
      "Selector visual de 5 áreas con fotografía real, buscador de 12 tratamientos y reserva guiada por especialidad con código de cita para Lince.",
    findings: [
      {
        title: "Correo genérico en la cabecera",
        detail:
          "Publican citasclimedent@gmail.com en lugar de un correo corporativo bajo @clinicadentallince.com, lo cual resta autoridad frente a pacientes nuevos.",
      },
      {
        title: "Sin flujo guiado de cita por especialidad",
        detail:
          "Las 12 especialidades aparecen mezcladas sin un selector rápido que ayude al paciente a elegir el motivo de consulta y coordinar turno en pocos pasos.",
      },
    ],
    palette: [
      { name: "Cobalto Climedent", hex: "#0164B3" },
      { name: "Cian Clínico", hex: "#1DC1DD" },
      { name: "Azul Naval", hex: "#062B52" },
      { name: "Niebla Clara", hex: "#F4F7FA" },
    ],
    fonts: {
      display: "Instrument Serif",
      body: "DM Sans",
      mono: "JetBrains Mono",
    },
    heroImage: "/images/propuestas/climedent.webp",
    previewImage: "/images/previews/propuesta-climedent.webp",
    livePath: "/propuestas/climedent",
    liveUrl: `${BASE_URL}/propuestas/climedent`,
    emailSubject: "Propuesta inicial de página web para Climedent (Lince)",
    emailBody: `Hola, equipo de Climedent:

Soy Alexander, desarrollador web de Lince. Revisando su página actual (clinicadentallince.com) vi que cuentan con una oferta muy completa en Jr. Francisco Lazo 1885, pero pensé que la presentación digital podría transmitir mayor calma y facilitar el agendamiento por especialidad.

Preparé una primera muestra funcional pensada específicamente para Climedent, con sus especialidades y un selector interactivo de citas:
${BASE_URL}/propuestas/climedent

Es una versión inicial y limpia. Si les gusta la dirección, podemos conversar para armar una versión completa con mayor diseño, animaciones a medida, dominio de correo corporativo y conexión directa a WhatsApp para captar más pacientes.

Quedo atento a sus comentarios.

Saludos,
Alexander
Diseño web y mejora de sistemas — Lince, Lima
Correo: gatodurmiendo1342@gmail.com
Instagram: https://www.instagram.com/alexander_19lk/`,
    docPath: "docs/propuestas-clientes/01-climedent.md",
  },
  {
    id: "P02",
    index: "02",
    slug: "estudio-jibaja",
    name: "Estudio Contable Jibaja",
    shortName: "Estudio Jibaja",
    district: "Jesús María",
    sector: "Contabilidad y tributación",
    websiteUrl: "https://estudiojibaja.com",
    email: "info@estudiojibaja.com",
    phone: "+51 982 114 468",
    address: "Av. Cuba 254 Dpto 402, Jesús María",
    schedule: "Atención a empresas y personas naturales",
    services: [
      "Outsourcing contable",
      "Asesoría tributaria y declaraciones",
      "Gestión laboral y planillas",
      "Constitución y formalización de empresas",
      "Reconstrucción contable",
      "Asesoría a personas naturales",
      "Auditoría interna",
    ],
    summary:
      "Estudio contable en Jesús María enfocado en orden tributario, gestión de planillas, formalización y reconstrucción contable para empresas y profesionales.",
    designReference: "Fintech Editorial con Video Real (Ready + Slite)",
    designRationale:
      "Construida con el verde agua (#14AB9E) y cobalto corporativo (#083480) reales del estudio, su video animado oficial, fotografía de Jhonny, sus 5 logotipos de clientes y planes Mype a precio fijo (S/ 150, S/ 200, S/ 350).",
    interactiveFeature:
      "Marquesina de clientes reales, comparador Mensual/Anual de planes Mype y estimador orientativo por régimen tributario y planilla.",
    findings: [
      {
        title: "Mensaje de error HTML visible en la web",
        detail:
          "El sitio expone literalmente el texto 'Tu navegador no soporta el video HTML5.' como respaldo defectuoso en su bloque principal.",
      },
      {
        title: "Correo de ejemplo en el código público",
        detail:
          "Se detectó un placeholder genérico ('luisperez@email.com') visible en la estructura de formulario, afectando la percepción de cuidado técnico.",
      },
    ],
    palette: [
      { name: "Cobalto Jibaja", hex: "#083480" },
      { name: "Turquesa Menta", hex: "#14AB9E" },
      { name: "Cielo Técnico", hex: "#F4F9FD" },
      { name: "Azul Ejecutivo", hex: "#2E5AA6" },
    ],
    fonts: {
      display: "Cormorant Garamond",
      body: "DM Sans",
      mono: "JetBrains Mono",
    },
    heroImage: "/images/propuestas/estudio-jibaja.webp",
    previewImage: "/images/previews/propuesta-estudio-jibaja.webp",
    livePath: "/propuestas/estudio-jibaja",
    liveUrl: `${BASE_URL}/propuestas/estudio-jibaja`,
    emailSubject: "Muestra web inicial para Estudio Contable Jibaja (Jesús María)",
    emailBody: `Hola, equipo de Estudio Contable Jibaja:

Soy Alexander, desarrollador web en Lima. Revisando estudiojibaja.com noté un par de detalles técnicos en el sitio actual (como el aviso de video HTML5 no soportado y un correo de ejemplo visible en formulario) que no hacen justicia al nivel de sus servicios contables y de auditoría.

Les preparé una muestra funcional inicial hecha con los datos y especialidades reales de su oficina en Av. Cuba 254, incluyendo un orientador rápido por régimen tributario:
${BASE_URL}/propuestas/estudio-jibaja

Esta es una propuesta base simple. Si desean, podemos trabajar una versión más completa con mayor diseño, animaciones sutiles, calendario de vencimientos y formularios conectados a su flujo interno.

Quedo atento a si desean revisarlo juntos.

Saludos,
Alexander
Diseño web y consultoría de sistemas — Lince, Lima
Correo: gatodurmiendo1342@gmail.com
Instagram: https://www.instagram.com/alexander_19lk/`,
    docPath: "docs/propuestas-clientes/02-estudio-jibaja.md",
  },
  {
    id: "P03",
    index: "03",
    slug: "estudio-polo",
    name: "Estudio Contable Polo S.A.C.",
    shortName: "Estudio Polo",
    district: "Pueblo Libre",
    sector: "Contabilidad y planillas",
    websiteUrl: "https://estudiopolo.com",
    email: "jpolo@estudiopolo.com",
    altEmail: "estudiopolo@gmail.com",
    phone: "936 498 266",
    address: "Av. Bolívar N.° 524 Ofic. 414, Pueblo Libre",
    schedule: "Atención corporativa en Pueblo Libre",
    services: [
      "Outsourcing contable",
      "Outsourcing de planillas",
      "Asesorías tributarias y laborales",
      "Revisión y actualización contable",
      "Declaraciones juradas",
      "Alianzas estratégicas",
    ],
    summary:
      "Firma contable de Pueblo Libre especializada en outsourcing contable, gestión de planillas, declaraciones y regularización para pymes peruanas.",
    designReference: "Despacho Burdeos & Índigo (Monograph + SVZ Design)",
    designRationale:
      "Adopta la identidad oficial del estudio (burdeos #5F2A35, índigo #3B2997, escudo real y fotografía del equipo) junto a sus 8 logotipos de clientes reales y corrige la errata del título HTML original.",
    interactiveFeature:
      "Muro cinético de 8 clientes corporativos, acordeón de áreas de práctica y calculadora interactiva de alcance contable y planillas.",
    findings: [
      {
        title: "Error ortográfico literal en el título HTML",
        detail:
          "La etiqueta oficial <title> del sitio contiene la errata 'HONESITDAD' en lugar de 'HONESTIDAD', visible tanto en la pestaña del navegador como en Google.",
      },
      {
        title: "Maquetación Divi anticuada",
        detail:
          "La estructura visual depende de una plantilla antigua pesada y poco jerarquizada para captar clientes B2B desde móvil.",
      },
    ],
    palette: [
      { name: "Burdeos Polo", hex: "#5F2A35" },
      { name: "Índigo Ejecutivo", hex: "#3B2997" },
      { name: "Alabastro", hex: "#F8F6F6" },
      { name: "Carbón Pizarra", hex: "#1E1819" },
    ],
    fonts: {
      display: "Playfair Display",
      body: "DM Sans",
      mono: "JetBrains Mono",
    },
    heroImage: "/images/propuestas/estudio-polo.webp",
    previewImage: "/images/previews/propuesta-estudio-polo.webp",
    livePath: "/propuestas/estudio-polo",
    liveUrl: `${BASE_URL}/propuestas/estudio-polo`,
    emailSubject: "Propuesta web inicial para Estudio Contable Polo S.A.C.",
    emailBody: `Estimado equipo de Estudio Contable Polo S.A.C.:

Soy Alexander, desarrollador web en Lima. Revisando estudiopolo.com detecté un detalle importante en el título que muestra Google y la pestaña del navegador (aparece escrito "HONESITDAD"), además de una estructura visual que hoy podría verse mucho más actual y confiable para empresas que buscan outsourcing contable.

Diseñé una primera muestra funcional con sus servicios reales en Av. Bolívar 524 y una calculadora rápida de alcance contable y planillas:
${BASE_URL}/propuestas/estudio-polo

Es una página inicial limpia y ligera. Si les interesa dar el siguiente paso, puedo preparar una versión de mayor impacto con animaciones, descarga de brochures y optimización completa para buscadores.

Saludos cordiales,
Alexander
Diseño web y mejora de sistemas — Lince, Lima
Correo: gatodurmiendo1342@gmail.com
Instagram: https://www.instagram.com/alexander_19lk/`,
    docPath: "docs/propuestas-clientes/03-estudio-polo.md",
  },
  {
    id: "P04",
    index: "04",
    slug: "libbera-psicologia",
    name: "Libbera Centro Psicológico",
    shortName: "Libbera",
    district: "San Borja",
    sector: "Salud mental",
    websiteUrl: "https://libbera.com.pe",
    email: "informes@libbera.com.pe",
    phone: "+51 948 600 525",
    address: "Jr. Gozzoli Norte 654 - 101, San Borja",
    schedule: "Atención presencial y virtual los 365 días",
    services: [
      "Atención presencial (San Borja) y virtual",
      "Programa de adicciones (ambulatorio e internamiento en sede Mala)",
      "Terapia dialéctico-conductual (DBT)",
      "Trastornos de conducta alimentaria (anorexia y bulimia)",
      "Ansiedad, TOC y ataques de pánico",
    ],
    summary:
      "Centro psicológico especializado en San Borja con atención presencial y virtual todos los días del año, abordando ansiedad, DBT, alimentación y adicciones.",
    designReference: "Bienestar Sereno en Ondas Vivas (Slite + Superlist)",
    designRationale:
      "Integra la paleta real de Libbera (azul profundo #23264A, turquesa #0E83A4/#57BFDC, bígaro #5A5CA6 y verde lima #B8D25A), un lienzo de respiración a 60fps, su logotipo oficial, foto grupal y retratos de 4 psicólogos reales.",
    interactiveFeature:
      "Conmutador de modalidad (San Borja / Virtual / Sede Mala), matriz de 8 programas y asistente confidencial de orientación en 3 pasos.",
    findings: [
      {
        title: "Menú excesivamente denso",
        detail:
          "La navegación actual obliga al visitante a recorrer muchas categorías antes de entender qué programa encaja con su necesidad y cómo agendar.",
      },
      {
        title: "Separación poco clara entre modalidades",
        detail:
          "Conviene diferenciar visualmente desde el primer pantallazo las citas presenciales en San Borja, las sesiones virtuales y el internamiento en sede Mala.",
      },
    ],
    palette: [
      { name: "Azul Calma", hex: "#23264A" },
      { name: "Turquesa Vida", hex: "#57BFDC" },
      { name: "Bígaro Suave", hex: "#5A5CA6" },
      { name: "Lima Hoja", hex: "#B8D25A" },
    ],
    fonts: {
      display: "Fraunces",
      body: "DM Sans",
      mono: "JetBrains Mono",
    },
    heroImage: "/images/propuestas/libbera-psicologia.webp",
    previewImage: "/images/previews/propuesta-libbera-psicologia.webp",
    livePath: "/propuestas/libbera-psicologia",
    liveUrl: `${BASE_URL}/propuestas/libbera-psicologia`,
    emailSubject: "Muestra web pensada para Libbera Centro Psicológico (San Borja)",
    emailBody: `Hola, equipo de Libbera Centro Psicológico:

Soy Alexander, desarrollador web de Lima. Conocí su trabajo en Jr. Gozzoli Norte 654 (San Borja) y la cobertura que ofrecen todos los días del año en modalidad presencial y virtual. Sentí que su página actual tiene un menú demasiado cargado para alguien que busca orientación clara en un momento sensible.

Preparé una primera muestra web serena y ordenada, con un selector confidencial por modalidad y programa terapéutico:
${BASE_URL}/propuestas/libbera-psicologia

Es una base sencilla que busca mostrar otra manera de presentar su centro. Si desean una versión más completa —con animaciones suaves, fichas por terapeuta, recursos descargables y reservas integradas—, con gusto conversamos.

Un saludo cordial,
Alexander
Diseño web y mejora de sistemas — Lince, Lima
Correo: gatodurmiendo1342@gmail.com
Instagram: https://www.instagram.com/alexander_19lk/`,
    docPath: "docs/propuestas-clientes/04-libbera-psicologia.md",
  },
  {
    id: "P05",
    index: "05",
    slug: "imprenta-peruana",
    name: "Imprenta Peruana (Jagasher)",
    shortName: "Imprenta Peruana",
    district: "Breña",
    sector: "Artes gráficas B2B",
    websiteUrl: "https://imprentaperuana.com",
    email: "hola@imprentaperuana.com",
    phone: "+51 987 927 188",
    address: "Jr. Joaquín Bernal, Breña · RUC 20550009057",
    schedule: "Lun–Vie 08:00–18:00 · Sáb 08:00–14:00",
    services: [
      "Impresión offset industrial",
      "Ingeniería de empaques",
      "Etiquetas en rollo",
      "Rotulación y exteriores",
      "Merchandising B2B",
      "Producción digital exprés",
    ],
    summary:
      "Operador gráfico industrial en Breña (Jagasher) con líneas offset, ingeniería de empaques, etiquetas en rollo y producción digital para empresas.",
    designReference: "Estudio Gráfico CMYK Industrial (DONÜTS + Digital China)",
    designRationale:
      "Plantea la planta de Breña como un taller de ingeniería de color: tinta clave #0B1220, papel bond #F4F5F7 y planchas sólidas CMYK con video en bucle y marcas de registro en movimiento.",
    interactiveFeature:
      "Explorador interactivo de registro CMYK por planchas/papel y cotizador B2B de tirajes (100 a 25,000 unidades) con acabados y envío.",
    findings: [
      {
        title: "Sin pre-cotizador B2B en la landing",
        detail:
          "Los compradores corporativos deben redactar un correo desde cero sin una estimación de tiraje mínimo, plazo o especificaciones de acabado.",
      },
      {
        title: "Oportunidad de mostrar capacidad técnica",
        detail:
          "Sus líneas industriales (offset, empaques y etiquetas en rollo) ganarían mucha fuerza con una retícula técnica moderna orientada a jefaturas de compras.",
      },
    ],
    palette: [
      { name: "Tinta Key", hex: "#0B1220" },
      { name: "Cian Prensa", hex: "#00A8E8" },
      { name: "Magenta ISO", hex: "#E6007E" },
      { name: "Amarillo Proceso", hex: "#FFD500" },
    ],
    fonts: {
      display: "Space Grotesk",
      body: "DM Sans",
      mono: "JetBrains Mono",
    },
    heroImage: "/images/propuestas/imprenta-peruana.webp",
    previewImage: "/images/previews/propuesta-imprenta-peruana.webp",
    livePath: "/propuestas/imprenta-peruana",
    liveUrl: `${BASE_URL}/propuestas/imprenta-peruana`,
    emailSubject: "Propuesta web con cotizador B2B para Imprenta Peruana (Breña)",
    emailBody: `Hola, equipo de Imprenta Peruana (Jagasher):

Soy Alexander, desarrollador web de Lima. Revisando imprentaperuana.com vi la amplitud de sus servicios gráficos en Breña —desde offset industrial e ingeniería de empaques hasta etiquetas en rollo y digital exprés— y preparé una muestra pensada para facilitar las solicitudes de áreas de compras y marketing.

Pueden verla aquí con un cotizador interactivo de tirajes y acabados:
${BASE_URL}/propuestas/imprenta-peruana

Esta es una primera maqueta funcional y directa. Si desean una plataforma con mayor diseño, animaciones, descarga de plantillas de troquel o recepción ordenada de archivos de arte, quedo disponible para conversarlo.

Saludos,
Alexander
Diseño web y mejora de sistemas — Lince, Lima
Correo: gatodurmiendo1342@gmail.com
Instagram: https://www.instagram.com/alexander_19lk/`,
    docPath: "docs/propuestas-clientes/05-imprenta-peruana.md",
  },
  {
    id: "P06",
    index: "06",
    slug: "ophthalmo-pet",
    name: "Ophthalmo Pet",
    shortName: "Ophthalmo Pet",
    district: "Magdalena del Mar",
    sector: "Oftalmología veterinaria",
    websiteUrl: "https://www.ophthalmopetperu.com",
    email: "informes@ophthalmopetperu.com",
    altEmail: "citas@ophthalmopetperu.com",
    phone: "+51 998 708 811",
    address: "Av. Juan de Aliaga 733, Magdalena del Mar",
    schedule: "Atención especializada previa cita",
    services: [
      "Oftalmología veterinaria especializada",
      "Evaluación clínica con lámpara de hendidura",
      "Diagnóstico y tratamiento ocular",
      "Control y seguimiento para perros y gatos",
    ],
    summary:
      "Centro especializado en oftalmología veterinaria en Magdalena del Mar enfocado en diagnóstico preciso y cuidado ocular para perros y gatos.",
    designReference: "Óptica Oscura de Precisión (Moon UltraLight + Wayside)",
    designRationale:
      "Recupera la identidad real de Ophthalmo Pet (lima #B7C72C, magenta #C55292, carbón óptico #1F1F1F y su logotipo de ojo), sumando video macro y retícula animada de lámpara de hendidura a 60fps.",
    interactiveFeature:
      "Riel de lentes diagnósticos, comparador Perros/Gatos y triaje visual de urgencia ocular con pasos previos a la consulta.",
    findings: [
      {
        title: "Entidades HTML sin decodificar",
        detail:
          "El sitio actual muestra entidades crudas como '&eacute;' o '&iacute;' en su código/texto indexable, restando pulcritud al contenido.",
      },
      {
        title: "Falta de triaje ocular para tutores",
        detail:
          "Ante un ojo rojo, lagrimeo o golpe, los dueños de mascotas necesitan saber de inmediato si corresponde atención prioritaria o consulta programada.",
      },
    ],
    palette: [
      { name: "Carbón Óptico", hex: "#1F1F1F" },
      { name: "Lima Ophthalmo", hex: "#B7C72C" },
      { name: "Magenta Alerta", hex: "#C55292" },
      { name: "Cian Iris", hex: "#68CCD1" },
    ],
    fonts: {
      display: "Newsreader",
      body: "DM Sans",
      mono: "JetBrains Mono",
    },
    heroImage: "/images/propuestas/ophthalmo-pet.webp",
    previewImage: "/images/previews/propuesta-ophthalmo-pet.webp",
    livePath: "/propuestas/ophthalmo-pet",
    liveUrl: `${BASE_URL}/propuestas/ophthalmo-pet`,
    emailSubject: "Muestra web inicial para Ophthalmo Pet (Magdalena del Mar)",
    emailBody: `Hola, equipo de Ophthalmo Pet:

Soy Alexander, desarrollador web en Lima. Revisando ophthalmopetperu.com vi que cuentan con una especialidad muy valiosa en Av. Juan de Aliaga 733, pero detecté pequeños detalles técnicos (como entidades de texto tipo &eacute; / &iacute; en la codificación) y la oportunidad de ayudar a los tutores a identificar qué tan urgente es una consulta ocular.

Hice una primera muestra funcional con sus datos reales y un triaje rápido de síntomas oculares para perros y gatos:
${BASE_URL}/propuestas/ophthalmo-pet

Es una versión base simple para que vean el enfoque. Si les interesa llevarlo a un sitio completo con mayor diseño, animaciones, guía visual de síntomas y agendamiento directo, escríbame y lo coordinamos.

Saludos cordiales,
Alexander
Diseño web y mejora de sistemas — Lince, Lima
Correo: gatodurmiendo1342@gmail.com
Instagram: https://www.instagram.com/alexander_19lk/`,
    docPath: "docs/propuestas-clientes/06-ophthalmo-pet.md",
  },
  {
    id: "P07",
    index: "07",
    slug: "rst-automotriz",
    name: "RST Automotriz",
    shortName: "RST Automotriz",
    district: "Surquillo",
    sector: "Mecánica y flotas",
    websiteUrl: "https://rstautomotriz.pe",
    email: "rsilvat@rstautomotriz.pe",
    altEmail: "ramon.silva@rstautomotriz.pe",
    phone: "956 580 080 / 988 468 934",
    address: "Av. Víctor Alzamora 256, Barrio Médico, Surquillo",
    schedule: "Atención particular y flotas empresariales",
    services: [
      "Diagnóstico y reparación de motor",
      "Mantenimiento preventivo y correctivo",
      "Caja de cambios",
      "Aire acondicionado automotriz",
      "Planchado y pintura",
      "Atención a flotas empresariales",
      "Reserva de bahía de servicio",
    ],
    summary:
      "Taller automotriz integral en Barrio Médico (Surquillo) con servicios de motor, mantenimiento, caja de cambios, aire acondicionado, planchado y flotas.",
    designReference: "Taller Naval & Ámbar Multimarca (SVZ Design + Superlist)",
    designRationale:
      "Mantiene los colores oficiales de RST Automotriz (azul naval #072257, ámbar #D9A300 y logotipo hexagonal real) junto al collage real de marcas europeas y asiáticas, eliminando las barras duplicadas de la web actual.",
    interactiveFeature:
      "Conmutador hero Particular ↔ Flotas, selector de 8 sistemas mecánicos y orden de trabajo interactiva RST-XXXX para 1–25 unidades.",
    findings: [
      {
        title: "Título SEO genérico",
        detail:
          "El <title> actual es simplemente 'Inicio - RST AUTOMOTRIZ', perdiendo palabras clave clave como taller automotriz, Surquillo o mantenimiento de flotas.",
      },
      {
        title: "Barras de contacto duplicadas y sin cotizador",
        detail:
          "El encabezado repite datos de contacto y carece de un selector práctico para solicitar diagnóstico rápido o convenios de flota.",
      },
    ],
    palette: [
      { name: "Azul RST", hex: "#072257" },
      { name: "Ámbar Bahía", hex: "#D9A300" },
      { name: "Acero Claro", hex: "#F2F4F8" },
      { name: "Verde WhatsApp", hex: "#25D366" },
    ],
    fonts: {
      display: "Space Grotesk",
      body: "DM Sans",
      mono: "JetBrains Mono",
    },
    heroImage: "/images/propuestas/rst-automotriz.webp",
    previewImage: "/images/previews/propuesta-rst-automotriz.webp",
    livePath: "/propuestas/rst-automotriz",
    liveUrl: `${BASE_URL}/propuestas/rst-automotriz`,
    emailSubject: "Propuesta web inicial para RST Automotriz (Surquillo)",
    emailBody: `Hola, Ramón y equipo de RST Automotriz:

Soy Alexander, desarrollador web en Lima. Revisando rstautomotriz.pe vi todos los servicios que cubren en Barrio Médico (Surquillo), incluida la atención a flotas. Noté que el encabezado repite barras de contacto, el título en buscadores figura genérico ("Inicio - RST AUTOMOTRIZ") y no hay una forma ágil de pre-cotizar un mantenimiento.

Preparé una primera muestra funcional pensada para su taller, con selector para particulares y flotas:
${BASE_URL}/propuestas/rst-automotriz

Es una versión inicial sencilla. Si les interesa potenciar su presencia digital con un diseño más robusto, animaciones, seguimiento de reservas y mejor posicionamiento en Surquillo, con gusto conversamos.

Saludos,
Alexander
Diseño web y mejora de sistemas — Lince, Lima
Correo: gatodurmiendo1342@gmail.com
Instagram: https://www.instagram.com/alexander_19lk/`,
    docPath: "docs/propuestas-clientes/07-rst-automotriz.md",
  },
  {
    id: "P08",
    index: "08",
    slug: "estudio-caillaux",
    name: "Estudio Caillaux",
    shortName: "Estudio Caillaux",
    district: "Santiago de Surco",
    sector: "Servicios legales",
    websiteUrl: "https://estudiocaillaux.com",
    email: "recepcion@estudiocaillaux.com",
    phone: "+51 961 762 888",
    address: "Calle Mar Coral 164, Urb. Neptuno, Santiago de Surco",
    schedule: "Atención confidencial previa cita",
    services: [
      "Asesoría legal integral",
      "Estrategias jurídicas efectivas",
      "Acompañamiento con estricta confidencialidad",
      "Equipo legal multidisciplinario",
    ],
    summary:
      "Estudio jurídico en Urb. Neptuno (Santiago de Surco) orientado a asesoría legal integral, confidencialidad y acompañamiento multidisciplinario.",
    designReference: "Monografía Legal Soberana (Michael Kors + Hsu McCullough)",
    designRationale:
      "Integra la identidad real de Estudio Caillaux (marino soberano #0B2E4E, cobalto #2C76BB, obsidiana #0A0E14, emblema oficial y los 4 retratos reales del equipo legal) con navegación en mayúsculas uniformes.",
    interactiveFeature:
      "Monografía interactiva del equipo con cajón biográfico, índice de 4 áreas legales, artículos con visor modal y dossier privado CAX-XXXX.",
    findings: [
      {
        title: "Título HTML sin optimizar",
        detail:
          "La página principal utiliza '<title>estudiocaillaux - estudiocaillaux</title>', lo cual perjudica su presentación en buscadores y al compartir el enlace.",
      },
      {
        title: "Capitalización inconsistente en navegación",
        detail:
          "El menú mezcla estilos ('Servicio · artículos · CONTÁCTANOS'), afectando la sobriedad visual que exige un estudio legal.",
      },
    ],
    palette: [
      { name: "Marino Soberano", hex: "#0B2E4E" },
      { name: "Cobalto Judicial", hex: "#2C76BB" },
      { name: "Obsidiana", hex: "#0A0E14" },
      { name: "Esmeralda Regla", hex: "#1DB844" },
    ],
    fonts: {
      display: "Instrument Serif",
      body: "DM Sans",
      mono: "JetBrains Mono",
    },
    heroImage: "/images/propuestas/estudio-caillaux.webp",
    previewImage: "/images/previews/propuesta-estudio-caillaux.webp",
    livePath: "/propuestas/estudio-caillaux",
    liveUrl: `${BASE_URL}/propuestas/estudio-caillaux`,
    emailSubject: "Muestra web inicial para Estudio Caillaux (Santiago de Surco)",
    emailBody: `Estimados señores de Estudio Caillaux:

Soy Alexander, desarrollador web en Lima. Revisando estudiocaillaux.com noté pequeños detalles que podrían restarle presencia frente a clientes corporativos y familias —como el título repetido "estudiocaillaux - estudiocaillaux" en el navegador y estilos desiguales en el menú ("Servicio · artículos · CONTÁCTANOS").

Diseñé una primera muestra web editorial pensada para su despacho en Calle Mar Coral 164 (Surco), con un formulario confidencial estructurado para agendar consultas:
${BASE_URL}/propuestas/estudio-caillaux

Es una propuesta inicial sobria y ligera. Si desean ampliarla con perfiles de socios, biblioteca de artículos legales, animaciones sutiles y mejor posicionamiento en Google, quedo a su disposición.

Saludos cordiales,
Alexander
Diseño web y mejora de sistemas — Lince, Lima
Correo: gatodurmiendo1342@gmail.com
Instagram: https://www.instagram.com/alexander_19lk/`,
    docPath: "docs/propuestas-clientes/08-estudio-caillaux.md",
  },
  {
    id: "P09",
    index: "09",
    slug: "gps-group",
    name: "GPS Group",
    shortName: "GPS Group",
    district: "La Molina",
    sector: "Facilities y seguridad",
    websiteUrl: "https://gpsgroup.pe",
    email: "contacto@gpsgroup.pe",
    phone: "+51 983 705 248",
    address: "Av. Flora Tristán 364, La Molina",
    schedule: "Atención a empresas, edificios e instituciones",
    services: [
      "Seguridad privada integral",
      "Limpieza corporativa e industrial",
      "Saneamiento ambiental",
      "Gestión y dotación de personal",
    ],
    summary:
      "Operador corporativo en La Molina especializado en seguridad privada, limpieza profesional, saneamiento ambiental y gestión de personal para sedes empresariales.",
    designReference: "Centro de Operaciones & Radar (Digital China + Ready)",
    designRationale:
      "Respeta la identidad oficial de GPS Group (azul medianoche #082032, emblema dorado #C9B26B y acento rojo #CA2017) e integra sus 8 logotipos institucionales reales sobre un radar táctico de Lima a 60fps.",
    interactiveFeature:
      "Radar operativo interactivo de Lima, muro de 8 clientes corporativos, 4 pestañas de comando y calculadora de cobertura GPS-XXXX.",
    findings: [
      {
        title: "Presentación WordPress tradicional",
        detail:
          "Aunque sus servicios son sólidos, la página actual no ofrece una herramienta interactiva que permita dimensionar cobertura por sedes y turnos.",
      },
      {
        title: "Oportunidad de fortalecer el enfoque B2B",
        detail:
          "Separar visualmente las 4 líneas de negocio con un estimador de solicitud rápida facilita las cotizaciones de gerencias y administraciones.",
      },
    ],
    palette: [
      { name: "Medianoche GPS", hex: "#082032" },
      { name: "Oro Emblema", hex: "#C9B26B" },
      { name: "Rojo Señal", hex: "#CA2017" },
      { name: "Acero Limpio", hex: "#F3F5F8" },
    ],
    fonts: {
      display: "Space Grotesk",
      body: "DM Sans",
      mono: "JetBrains Mono",
    },
    heroImage: "/images/propuestas/gps-group.webp",
    previewImage: "/images/previews/propuesta-gps-group.webp",
    livePath: "/propuestas/gps-group",
    liveUrl: `${BASE_URL}/propuestas/gps-group`,
    emailSubject: "Propuesta web B2B inicial para GPS Group (La Molina)",
    emailBody: `Hola, equipo de GPS Group:

Soy Alexander, desarrollador web en Lima. Revisando gpsgroup.pe vi que integran cuatro frentes clave para empresas —seguridad privada, limpieza, saneamiento ambiental y gestión de personal— desde su sede en Av. Flora Tristán 364, La Molina.

Preparé una primera muestra web corporativa que ordena sus servicios y suma una calculadora rápida de cobertura por sedes y turnos:
${BASE_URL}/propuestas/gps-group

Se trata de una versión inicial limpia. Si les gustaría evolucionarla hacia una plataforma con mayor impacto visual, animaciones, fichas descargables para licitaciones y canales de cotización ágiles, quedo atento para conversarlo.

Saludos cordiales,
Alexander
Diseño web y mejora de sistemas — Lince, Lima
Correo: gatodurmiendo1342@gmail.com
Instagram: https://www.instagram.com/alexander_19lk/`,
    docPath: "docs/propuestas-clientes/09-gps-group.md",
  },
  {
    id: "P10",
    index: "10",
    slug: "classic-lavanderia",
    name: "Classic Lavandería Premium",
    shortName: "Classic Lavandería",
    district: "San Miguel",
    sector: "Lavandería boutique",
    websiteUrl: "https://classicpremium.pe",
    email: "info@classicpremium.pe",
    phone: "+51 963 395 580",
    address:
      "Cobertura delivery en San Miguel (tienda física: Av. Ricardo Tizón y Bueno 580, Jesús María)",
    schedule: "Recojo y entrega a domicilio en San Miguel",
    services: [
      "Lavado al seco de prendas delicadas",
      "Lavandería premium por prenda",
      "Limpieza de edredones y ropa de cama",
      "Recojo y entrega a domicilio en San Miguel",
    ],
    summary:
      "Lavandería boutique con lavado al seco, cuidado de prendas delicadas y servicio de recojo y entrega a domicilio con cobertura en San Miguel.",
    designReference: "Couture Noir & Oro (Michael Kors + April Ford)",
    designRationale:
      "Preserva el negro terciopelo (#0B0B0D) y dorado sastre (#FFCB5D) de la marca junto a sus fotografías reales de alta costura y tienda en Jesús María, reemplazando Wix por velocidad y editorialidad.",
    interactiveFeature:
      "Atelier interactivo de 6 especialidades con carga directa al estimador, 9 contadores de prendas, barra de recojo gratis y código CLP-XXXX.",
    findings: [
      {
        title: "Construida en Wix con carga pesada",
        detail:
          "El sitio actual carga recursos desde static.parastorage.com (Wix), generando mayor peso en fuentes/scripts y menor control sobre velocidad móvil.",
      },
      {
        title: "Sin cotizador rápido de recojo",
        detail:
          "Los clientes en San Miguel que desean enviar sacos, camisas o edredones ganarían claridad con un estimador instantáneo de prendas antes de coordinar por WhatsApp.",
      },
    ],
    palette: [
      { name: "Negro Terciopelo", hex: "#0B0B0D" },
      { name: "Oro Couture", hex: "#FFCB5D" },
      { name: "Verde Atelier", hex: "#018885" },
      { name: "Seda Marfil", hex: "#F9F8F5" },
    ],
    fonts: {
      display: "Cormorant Garamond",
      body: "DM Sans",
      mono: "JetBrains Mono",
    },
    heroImage: "/images/propuestas/classic-lavanderia.webp",
    previewImage: "/images/previews/propuesta-classic-lavanderia.webp",
    livePath: "/propuestas/classic-lavanderia",
    liveUrl: `${BASE_URL}/propuestas/classic-lavanderia`,
    emailSubject: "Muestra web rápida para Classic Lavandería Premium (San Miguel)",
    emailBody: `Hola, equipo de Classic Lavandería Premium:

Soy Alexander, desarrollador web en Lima. Revisando classicpremium.pe y su cobertura a domicilio en San Miguel, vi que el sitio actual funciona sobre Wix —lo que suele hacerlo más pesado en celulares— y no cuenta con un estimador rápido de prendas o edredones antes de agendar recojo.

Hice una primera muestra web ligera y limpia pensada para su marca, con un calculador sencillo para coordinar recojos en San Miguel:
${BASE_URL}/propuestas/classic-lavanderia

Es una versión inicial de muestra. Si desean migrar a una web más rápida, con mayor diseño, animaciones suaves, seguimiento de pedidos y mejor posicionamiento por distrito, con gusto conversamos.

Saludos,
Alexander
Diseño web y mejora de sistemas — Lince, Lima
Correo: gatodurmiendo1342@gmail.com
Instagram: https://www.instagram.com/alexander_19lk/`,
    docPath: "docs/propuestas-clientes/10-classic-lavanderia.md",
  },
];

export function getProspectBySlug(slug: string): ProspectItem | undefined {
  return PROSPECTS.find((p) => p.slug === slug);
}
