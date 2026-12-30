"use client";

import { useState } from "react";
import {
  ArrowDownRight,
  Check,
  Clock,
  Droplets,
  Leaf,
  MapPin,
  Menu,
  ShoppingBag,
  Sparkles,
  Sun,
  Thermometer,
  X,
} from "lucide-react";

type OccasionId = "aniversario" | "cumpleanos" | "agradecimiento" | "porque-si";
type SizeId = "petite" | "clasico" | "autor" | "escultorico";
type PaletteId = "rubor-lino" | "verde-cal" | "tierra-ocre" | "silvestre-costeno";
type ExtraId = "florero-gres" | "vela-soya" | "lazo-seda";
type CareTabId = "rosas" | "ranunculos" | "eucalipto" | "secas";
type DeliveryWindowId = "express" | "manana" | "tarde";

interface OccasionOption {
  id: OccasionId;
  label: string;
  note: string;
}

interface SizeOption {
  id: SizeId;
  label: string;
  price: number;
  stems: string;
  height: string;
  scale: number;
  bloomTier: 1 | 2 | 3 | 4;
}

interface PaletteColors {
  primary: string;
  secondary: string;
  light: string;
  accent: string;
  foliage: string;
  foliageSoft: string;
  dried: string;
  ribbon: string;
}

interface PaletteOption {
  id: PaletteId;
  code: string;
  label: string;
  description: string;
  species: string[];
  colors: PaletteColors;
}

interface ExtraOption {
  id: ExtraId;
  label: string;
  price: number;
  detail: string;
}

interface DistrictOption {
  name: string;
  fee: number;
  eta: string;
}

interface DeliveryWindowOption {
  id: DeliveryWindowId;
  label: string;
  range: string;
}

interface CollectionPreset {
  id: string;
  edition: string;
  name: string;
  subtitle: string;
  notes: string;
  occasion: OccasionId;
  size: SizeId;
  palette: PaletteId;
  extras: ExtraId[];
}

interface CareMetric {
  label: string;
  valueLabel: string;
  percent: number;
  tone: "sage" | "clay";
}

interface CareGuideEntry {
  id: CareTabId;
  label: string;
  latin: string;
  summary: string;
  watering: string;
  light: string;
  climate: string;
  limaTip: string;
  metrics: CareMetric[];
  steps: { index: string; title: string; detail: string }[];
}

interface OrderConfirmation {
  code: string;
  occasion: string;
  size: string;
  palette: string;
  extras: string[];
  district: string;
  windowLabel: string;
  windowRange: string;
  recipient: string;
  message: string;
  subtotal: number;
  shipping: number;
  total: number;
}

const OCCASIONS: OccasionOption[] = [
  { id: "aniversario", label: "Aniversario", note: "Tonos íntimos y silueta pausada" },
  { id: "cumpleanos", label: "Cumpleaños", note: "Mayor ritmo y tallos luminosos" },
  { id: "agradecimiento", label: "Agradecimiento", note: "Gesto sereno de mesa y estudio" },
  { id: "porque-si", label: "Porque sí", note: "Follaje libre, aire de jardín" },
];

const SIZES: SizeOption[] = [
  {
    id: "petite",
    label: "Petite",
    price: 95,
    stems: "12 tallos aprox.",
    height: "32 cm",
    scale: 0.86,
    bloomTier: 1,
  },
  {
    id: "clasico",
    label: "Clásico",
    price: 165,
    stems: "20 tallos aprox.",
    height: "42 cm",
    scale: 0.94,
    bloomTier: 2,
  },
  {
    id: "autor",
    label: "Autor",
    price: 245,
    stems: "30 tallos aprox.",
    height: "52 cm",
    scale: 1.0,
    bloomTier: 3,
  },
  {
    id: "escultorico",
    label: "Escultórico",
    price: 340,
    stems: "42 tallos aprox.",
    height: "65 cm",
    scale: 1.06,
    bloomTier: 4,
  },
];

const PALETTES: PaletteOption[] = [
  {
    id: "rubor-lino",
    code: "PL. I",
    label: "Rubor & Lino",
    description: "Rosas de jardín en arcilla suave, lisianthus crema y eucalipto mate.",
    species: ["Rosa inglesa", "Lisianthus lino", "Ranúnculo crema", "Eucalipto plata"],
    colors: {
      primary: "#C87D6F",
      secondary: "#DFB2A6",
      light: "#F4EDE3",
      accent: "#965347",
      foliage: "#3F4E42",
      foliageSoft: "#758877",
      dried: "#CBB99F",
      ribbon: "#E0D4C3",
    },
  },
  {
    id: "verde-cal",
    code: "PL. II",
    label: "Verde & Cal",
    description: "Arquitectura monocroma de follajes plateados, ramas de olivo y flores marfil.",
    species: ["Ranúnculo marfil", "Olivo limeño", "Eucalipto cinerea", "Trigo pálido"],
    colors: {
      primary: "#E6DFD2",
      secondary: "#B7C2B2",
      light: "#F7F3EC",
      accent: "#60725E",
      foliage: "#2E3D32",
      foliageSoft: "#7E9384",
      dried: "#D5CCB8",
      ribbon: "#CECABF",
    },
  },
  {
    id: "tierra-ocre",
    code: "PL. III",
    label: "Tierra & Ocre",
    description: "Terracota mineral, rosas té, espigas secas y acentos de corteza tibia.",
    species: ["Rosa toffee", "Crisantemo ocre", "Stipa dorada", "Rama de eucalipto"],
    colors: {
      primary: "#B4654A",
      secondary: "#D39A67",
      light: "#EAD7C1",
      accent: "#7A4230",
      foliage: "#4F5A45",
      foliageSoft: "#8D8B68",
      dried: "#C5A173",
      ribbon: "#C8B197",
    },
  },
  {
    id: "silvestre-costeno",
    code: "PL. IV",
    label: "Silvestre Costeño",
    description: "Bruma azul grisácea, camomila tibia, delphinium pálido y avena de playa.",
    species: ["Camomila fresca", "Escabiosa bruma", "Avena costeña", "Romero florido"],
    colors: {
      primary: "#7D8E94",
      secondary: "#DFC996",
      light: "#F3EFE8",
      accent: "#4E635B",
      foliage: "#3E5148",
      foliageSoft: "#8FA198",
      dried: "#D2C1A5",
      ribbon: "#C9C3B9",
    },
  },
];

const EXTRAS: ExtraOption[] = [
  {
    id: "florero-gres",
    label: "Florero de gres",
    price: 55,
    detail: "Cerámica torneada a mano, esmalte mate crudo",
  },
  {
    id: "vela-soya",
    label: "Vela de soya botánica",
    price: 45,
    detail: "180 g · notas de higo verde, cedro y geranio",
  },
  {
    id: "lazo-seda",
    label: "Lazo de seda cruda",
    price: 20,
    detail: "Cinta de seda cruda tejida y deshilachada a mano",
  },
];

const DISTRICTS: DistrictOption[] = [
  { name: "Miraflores", fee: 15, eta: "90–120 min" },
  { name: "Barranco", fee: 15, eta: "90–120 min" },
  { name: "San Isidro", fee: 15, eta: "90–120 min" },
  { name: "Lince", fee: 18, eta: "2 h aprox." },
  { name: "Surco", fee: 22, eta: "2–3 h aprox." },
  { name: "La Molina", fee: 28, eta: "3 h aprox." },
];

const DELIVERY_WINDOWS: DeliveryWindowOption[] = [
  { id: "express", label: "Express hoy", range: "Próximos 120 min" },
  { id: "manana", label: "Mañana", range: "09:00 – 12:00" },
  { id: "tarde", label: "Tarde", range: "13:00 – 17:00" },
];

const COLLECTION: CollectionPreset[] = [
  {
    id: "malecon",
    edition: "ED. 01",
    name: "Mañana en el Malecón",
    subtitle: "Clásico · Rubor & Lino",
    notes: "Rosas de jardín en arcilla rosa, lisianthus crema y eucalipto plata atado en seda cruda.",
    occasion: "aniversario",
    size: "clasico",
    palette: "rubor-lino",
    extras: ["lazo-seda"],
  },
  {
    id: "jardin-piedra",
    edition: "ED. 02",
    name: "Jardín de Piedra",
    subtitle: "Autor · Verde & Cal",
    notes: "Composición de calma botánica con ranúnculos marfil y olivo en florero de gres.",
    occasion: "agradecimiento",
    size: "autor",
    palette: "verde-cal",
    extras: ["florero-gres"],
  },
  {
    id: "arcilla-otono",
    edition: "ED. 03",
    name: "Arcilla de Verano",
    subtitle: "Escultórico · Tierra & Ocre",
    notes: "Tallos altos en terracota y ocre mineral acompañados de vela de soya botánica.",
    occasion: "cumpleanos",
    size: "escultorico",
    palette: "tierra-ocre",
    extras: ["vela-soya"],
  },
  {
    id: "brisa-barranco",
    edition: "ED. 04",
    name: "Brisa de Barranco",
    subtitle: "Petite · Silvestre Costeño",
    notes: "Gesto ligero de camomila, escabiosa bruma y espigas secas envuelto en papel algodón.",
    occasion: "porque-si",
    size: "petite",
    palette: "silvestre-costeno",
    extras: [],
  },
];

const CARE_GUIDES: CareGuideEntry[] = [
  {
    id: "rosas",
    label: "Rosas de jardín",
    latin: "Rosa × hybrida",
    summary:
      "Pétalos densos y fragancia sutil que se abren lentamente en 48 horas. Retirar los pétalos protectores exteriores ayuda a revelar su copa real.",
    watering: "Cambio cada 2 días",
    light: "Luz indirecta fresca",
    climate: "16° – 22° C",
    limaTip:
      "En tardes húmedas de verano en Lima, llena solo un tercio del florero para evitar que el tallo se ablande y mantén el arreglo lejos de la fruta madura.",
    metrics: [
      { label: "Vida en florero", valueLabel: "7 – 10 días", percent: 72, tone: "sage" },
      { label: "Demanda de agua", valueLabel: "Alta", percent: 86, tone: "clay" },
      { label: "Tolerancia al calor costero", valueLabel: "Media", percent: 56, tone: "sage" },
    ],
    steps: [
      {
        index: "01",
        title: "Corte limpio en bisel",
        detail: "Recorta 2 cm en diagonal con tijera de podar bien limpia antes de hidratar.",
      },
      {
        index: "02",
        title: "Retiro de hojas bajas",
        detail: "Ninguna hoja debe tocar el agua; eso prolonga la frescura del ramo hasta 3 días.",
      },
      {
        index: "03",
        title: "Recarga y aireado",
        detail: "Lava el florero con agua tibia cada 48 horas y reubícalo lejos del sol de la tarde.",
      },
    ],
  },
  {
    id: "ranunculos",
    label: "Ranúnculos",
    latin: "Ranunculus asiaticus",
    summary:
      "Capas concéntricas finas como papel de seda sobre tallos huecos muy sensibles al exceso de agua y al calor directo.",
    watering: "Cada 2 días · poca agua",
    light: "Luz suave o semisombra",
    climate: "14° – 19° C",
    limaTip:
      "Si el tallo se arquea en un día caluroso, recorta 1 cm y envuelve el ramo en papel húmedo durante 20 minutos antes de devolverlo al agua fría.",
    metrics: [
      { label: "Vida en florero", valueLabel: "8 – 12 días", percent: 80, tone: "sage" },
      { label: "Demanda de agua", valueLabel: "Moderada", percent: 48, tone: "clay" },
      { label: "Tolerancia al calor costero", valueLabel: "Delicada", percent: 42, tone: "sage" },
    ],
    steps: [
      {
        index: "01",
        title: "Columna baja de agua",
        detail: "Basta con 4 a 6 cm de agua fría en el fondo del florero; los tallos huecos lo agradecen.",
      },
      {
        index: "02",
        title: "Corte recto con navaja",
        detail: "Evita aplastar el tallo con tijeras romas para asegurar una absorción pareja.",
      },
      {
        index: "03",
        title: "Lugar fresco nocturno",
        detail: "Cambiar el florero a un rincón fresco por la noche multiplica su firmeza.",
      },
    ],
  },
  {
    id: "eucalipto",
    label: "Eucalipto",
    latin: "Eucalyptus cinerea",
    summary:
      "Follaje escultórico de tono plateado y aroma balsámico que sostiene la estructura del ramo y seca de forma impecable.",
    watering: "Cambio cada 4 días",
    light: "Luz natural difusa",
    climate: "15° – 25° C",
    limaTip:
      "Cuando las demás flores cumplan su ciclo, separa las ramas de eucalipto y cuélgalas boca abajo en un baño bien ventilado para aprovechar el vapor.",
    metrics: [
      { label: "Vida en florero", valueLabel: "18 – 25 días", percent: 94, tone: "sage" },
      { label: "Demanda de agua", valueLabel: "Baja", percent: 34, tone: "clay" },
      { label: "Potencial de secado", valueLabel: "Excelente", percent: 96, tone: "sage" },
    ],
    steps: [
      {
        index: "01",
        title: "Despunte de corteza",
        detail: "Retira las hojas inferiores y realiza una pequeña hendidura vertical de 1 cm en la base.",
      },
      {
        index: "02",
        title: "Agua limpia y templada",
        detail: "Cambiar el agua cada 4 días evita que el aceite esencial enturbie el vidrio o el gres.",
      },
      {
        index: "03",
        title: "Segunda vida en seco",
        detail: "Pasadas dos semanas puedes retirar el agua y conservar el follaje en un florero seco.",
      },
    ],
  },
  {
    id: "secas",
    label: "Flores secas",
    latin: "Helichrysum & Stipa",
    summary:
      "Espigas de avena, siempreviva y stipa curadas lentamente en el estudio. No requieren agua y envejecen con tonos cálidos de papel.",
    watering: "Sin agua · nunca",
    light: "Luz indirecta seca",
    climate: "Ambiente ventilado",
    limaTip:
      "En distritos cercanos al malecón, mantenlas alejadas de ventanas abiertas a la neblina marina para conservar la rigidez y el color mineral.",
    metrics: [
      { label: "Longevidad en casa", valueLabel: "8 – 18 meses", percent: 98, tone: "sage" },
      { label: "Demanda de agua", valueLabel: "0% (Seco)", percent: 6, tone: "clay" },
      { label: "Cuidado requerido", valueLabel: "Mínimo", percent: 18, tone: "sage" },
    ],
    steps: [
      {
        index: "01",
        title: "Cerámica o vidrio seco",
        detail: "Asegúrate de que el florero esté completamente limpio y sin humedad residual.",
      },
      {
        index: "02",
        title: "Limpieza con aire suave",
        detail: "Para quitar el polvo, usa un secador en aire frío a baja potencia y a 35 cm de distancia.",
      },
      {
        index: "03",
        title: "Sombra luminosa",
        detail: "Evita el sol directo para que los ocres y arcillas no se decoloren prematuramente.",
      },
    ],
  },
];

function formatPEN(amount: number): string {
  return `S/ ${amount}`;
}

function getExtrasTotal(ids: ExtraId[]): number {
  return ids.reduce((sum, id) => {
    const found = EXTRAS.find((item) => item.id === id);
    return sum + (found ? found.price : 0);
  }, 0);
}

function buildOrderCode(
  occasion: OccasionId,
  size: SizeId,
  palette: PaletteId,
  district: string,
  seq: number
): string {
  const seed = `${occasion}-${size}-${palette}-${district}-${seq}`;
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) % 900;
  }
  const num = String(100 + hash);
  const distTag = district
    .replace(/\s+/g, "")
    .slice(0, 2)
    .toUpperCase();
  const sizeTag = size.slice(0, 1).toUpperCase();
  return `ALR-${num}-${sizeTag}${distTag}`;
}

function BotanicalIllustration({
  palette,
  bloomTier,
  scale,
  showVase,
  showCandle,
  showRibbon,
  compact = false,
}: {
  palette: PaletteOption;
  bloomTier: 1 | 2 | 3 | 4;
  scale: number;
  showVase: boolean;
  showCandle: boolean;
  showRibbon: boolean;
  compact?: boolean;
}) {
  const { colors } = palette;
  const zoom = Math.min(1.22, Math.max(0.96, 0.94 + scale * 0.24));
  const swatches = [colors.primary, colors.secondary, colors.light, colors.foliage];
  const extrasTags = [
    showVase ? "Florero gres" : null,
    showCandle ? "Vela soya" : null,
    showRibbon ? "Lazo seda" : null,
  ].filter(Boolean) as string[];

  return (
    <div
      className={`relative w-full overflow-hidden border border-[#2A241E]/14 bg-[#EFE9DD] ${
        compact ? "aspect-square" : "aspect-[4/3] max-h-[340px]"
      }`}
      aria-label={`Composición botánica en paleta ${palette.label}`}
    >
      {/* Real studio floral photography framed to size tier */}
      <img
        src="/images/projects/alore-diseno-floral.webp"
        alt={`Arreglo botánico de temporada en paleta ${palette.label}`}
        className="h-full w-full object-cover object-center transition-transform duration-500 ease-out"
        style={{ transform: `scale(${zoom.toFixed(3)})` }}
      />

      {/* Delicate editorial palette tonal veil matching chosen swatch */}
      <div
        className="pointer-events-none absolute inset-0 transition-colors duration-500"
        style={{
          background: `radial-gradient(circle at 38% 35%, ${colors.light}22 0%, ${colors.primary}42 62%, ${colors.foliage}48 100%)`,
          mixBlendMode: "multiply",
        }}
      />

      {/* Fine botanical plate corner registration ticks */}
      <span className="pointer-events-none absolute top-2.5 left-2.5 h-3 w-3 border-t border-l border-[#FAF7F2]/80" />
      <span className="pointer-events-none absolute top-2.5 right-2.5 h-3 w-3 border-t border-r border-[#FAF7F2]/80" />
      <span className="pointer-events-none absolute bottom-10 left-2.5 h-3 w-3 border-b border-l border-[#FAF7F2]/80" />
      <span className="pointer-events-none absolute bottom-10 right-2.5 h-3 w-3 border-b border-r border-[#FAF7F2]/80" />

      {/* Proportion density scale indicator */}
      {!compact && (
        <div className="pointer-events-none absolute top-3 right-3 flex items-center gap-1 border border-[#2A241E]/15 bg-[#FAF7F2]/90 px-2 py-1 backdrop-blur-[2px]">
          {[1, 2, 3, 4].map((dot) => (
            <span
              key={dot}
              className="h-1.5 w-1.5 rounded-full transition-colors"
              style={{
                backgroundColor: dot <= bloomTier ? colors.accent : "rgba(42,36,30,0.18)",
              }}
            />
          ))}
          <span className="ml-1 font-mono text-[9px] tracking-[0.12em] uppercase text-[#2A241E]/75">
            N.{bloomTier}
          </span>
        </div>
      )}

      {/* Quiet bottom plate bar: palette swatches + selected extras */}
      <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 border-t border-[#2A241E]/15 bg-[#FAF7F2]/94 px-3 py-2 backdrop-blur-[2px]">
        <div className="flex items-center gap-1.5">
          {swatches.map((hex, i) => (
            <span
              key={`${hex}-${i}`}
              className="h-3 w-3 shrink-0 border border-[#2A241E]/20"
              style={{ backgroundColor: hex }}
            />
          ))}
          {!compact && (
            <span className="ml-1 truncate font-mono text-[9px] tracking-[0.1em] uppercase text-[#2A241E]/70">
              {palette.code}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5 truncate font-mono text-[9px] tracking-[0.08em] uppercase text-[#3F4E42]">
          {extrasTags.length > 0 ? extrasTags.join(" · ") : "Atado en kraft"}
        </div>
      </div>
    </div>
  );
}

function CareVignette({ tab }: { tab: CareTabId }) {
  const meta: Record<CareTabId, { num: string; abbr: string; bg: string; fg: string }> = {
    rosas: { num: "01", abbr: "ROS", bg: "#EFE3DE", fg: "#8C4A3F" },
    ranunculos: { num: "02", abbr: "RAN", bg: "#ECEEE7", fg: "#3F4E42" },
    eucalipto: { num: "03", abbr: "EUC", bg: "#E4EAE4", fg: "#2E3D32" },
    secas: { num: "04", abbr: "SEC", bg: "#EFE8D9", fg: "#7A5D3B" },
  };
  const info = meta[tab];
  return (
    <div
      className="flex h-16 w-16 shrink-0 flex-col items-center justify-center border border-[#2A241E]/18"
      style={{ backgroundColor: info.bg, color: info.fg }}
      aria-hidden="true"
    >
      <span className="font-mono text-[9px] tracking-[0.18em] opacity-75">{info.num}</span>
      <span className="mt-0.5 font-fraunces text-[18px] leading-none italic">{info.abbr}</span>
    </div>
  );
}

export function AloreFloralSite() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Configurator state
  const [occasion, setOccasion] = useState<OccasionId>("aniversario");
  const [size, setSize] = useState<SizeId>("clasico");
  const [paletteId, setPaletteId] = useState<PaletteId>("rubor-lino");
  const [extras, setExtras] = useState<ExtraId[]>(["lazo-seda"]);
  const [districtName, setDistrictName] = useState<string>("Miraflores");
  const [deliveryWindow, setDeliveryWindow] = useState<DeliveryWindowId>("express");
  const [recipient, setRecipient] = useState<string>("");
  const [cardMessage, setCardMessage] = useState<string>(
    "Para que esta semana huela un poco más a jardín abierto."
  );
  const [loadedPresetLabel, setLoadedPresetLabel] = useState<string | null>(null);
  const [submissionCount, setSubmissionCount] = useState<number>(0);
  const [confirmation, setConfirmation] = useState<OrderConfirmation | null>(null);

  // Care guide tab state
  const [activeCareTab, setActiveCareTab] = useState<CareTabId>("rosas");

  const activeOccasion = OCCASIONS.find((item) => item.id === occasion) ?? OCCASIONS[0];
  const activeSize = SIZES.find((item) => item.id === size) ?? SIZES[1];
  const activePalette = PALETTES.find((item) => item.id === paletteId) ?? PALETTES[0];
  const activeDistrict = DISTRICTS.find((item) => item.name === districtName) ?? DISTRICTS[0];
  const activeWindow =
    DELIVERY_WINDOWS.find((item) => item.id === deliveryWindow) ?? DELIVERY_WINDOWS[0];
  const activeCare = CARE_GUIDES.find((item) => item.id === activeCareTab) ?? CARE_GUIDES[0];

  const extrasSubtotal = getExtrasTotal(extras);
  const bouquetSubtotal = activeSize.price + extrasSubtotal;
  const grandTotal = bouquetSubtotal + activeDistrict.fee;

  function scrollToSection(id: string) {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function toggleExtra(id: ExtraId) {
    setConfirmation(null);
    setLoadedPresetLabel(null);
    setExtras((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function loadPreset(preset: CollectionPreset) {
    setOccasion(preset.occasion);
    setSize(preset.size);
    setPaletteId(preset.palette);
    setExtras(preset.extras);
    setConfirmation(null);
    setLoadedPresetLabel(`${preset.edition} — ${preset.name}`);
    scrollToSection("taller");
  }

  function handleSubmitOrder(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextCount = submissionCount + 1;
    setSubmissionCount(nextCount);
    const code = buildOrderCode(
      occasion,
      size,
      paletteId,
      activeDistrict.name,
      nextCount
    );
    const extraLabels = extras
      .map((id) => EXTRAS.find((item) => item.id === id)?.label)
      .filter((label): label is string => Boolean(label));

    setConfirmation({
      code,
      occasion: activeOccasion.label,
      size: `${activeSize.label} (${activeSize.stems})`,
      palette: activePalette.label,
      extras: extraLabels,
      district: activeDistrict.name,
      windowLabel: activeWindow.label,
      windowRange:
        activeWindow.id === "express" ? activeDistrict.eta : activeWindow.range,
      recipient: recipient.trim() || "Destinatario por confirmar",
      message:
        cardMessage.trim() || "Sin nota escrita — tarjeta en blanco de algodón.",
      subtotal: bouquetSubtotal,
      shipping: activeDistrict.fee,
      total: grandTotal,
    });
  }

  const navItems = [
    { label: "Taller de Ramo", target: "taller" },
    { label: "Colección", target: "coleccion" },
    { label: "Cuidado", target: "cuidado" },
    { label: "Estudio", target: "estudio" },
  ];

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-[#F5F0E8] text-[#2A241E] font-sans selection:bg-[#3F4E42] selection:text-[#F5F0E8]">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-[#2A241E]/15 bg-[#F5F0E8]/92 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 md:px-8">
          <button
            type="button"
            onClick={() => scrollToSection("inicio")}
            className="flex items-baseline gap-2.5 text-left focus:outline-none focus-visible:ring-1 focus-visible:ring-[#3F4E42]"
            aria-label="Alore Diseño Floral — Inicio"
          >
            <span className="font-fraunces italic text-[28px] leading-none tracking-[-0.02em] text-[#2A241E]">
              Alore
            </span>
            <span className="hidden sm:inline font-mono text-[10px] uppercase tracking-[0.18em] text-[#2A241E]/55">
              Diseño Floral
            </span>
          </button>

          <nav className="hidden md:flex items-center gap-7" aria-label="Navegación principal">
            {navItems.map((item) => (
              <button
                key={item.target}
                type="button"
                onClick={() => scrollToSection(item.target)}
                className="text-[12px] tracking-[0.06em] uppercase text-[#2A241E]/75 transition hover:text-[#3F4E42]"
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => scrollToSection("taller")}
              className="inline-flex items-center gap-2 rounded-[2px] border border-[#3F4E42] bg-[#3F4E42] px-3.5 py-2 text-[11px] font-medium uppercase tracking-[0.1em] text-[#F5F0E8] transition hover:bg-[#313E34] whitespace-nowrap"
            >
              <ShoppingBag className="h-3.5 w-3.5 shrink-0" />
              <span>Pedido</span>
              <span className="border-l border-[#F5F0E8]/25 pl-2 font-mono text-[10px] tabular-nums">
                {formatPEN(grandTotal)}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="inline-flex md:hidden h-9 w-9 items-center justify-center rounded-[2px] border border-[#2A241E]/20 text-[#2A241E] transition hover:bg-[#2A241E]/5"
              aria-label={mobileMenuOpen ? "Cerrar menú" : "Abrir menú"}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile navigation drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#2A241E]/15 bg-[#F5F0E8] px-5 py-4">
            <nav className="flex flex-col divide-y divide-[#2A241E]/10" aria-label="Menú móvil">
              {navItems.map((item) => (
                <button
                  key={item.target}
                  type="button"
                  onClick={() => scrollToSection(item.target)}
                  className="flex items-center justify-between py-3 text-left text-[13px] tracking-[0.06em] uppercase text-[#2A241E]"
                >
                  <span>{item.label}</span>
                  <ArrowDownRight className="h-3.5 w-3.5 text-[#3F4E42]" />
                </button>
              ))}
            </nav>
            <p className="mt-3 pt-3 border-t border-[#2A241E]/10 font-mono text-[10px] uppercase tracking-[0.14em] text-[#2A241E]/55">
              Miraflores · Delivery express Lima
            </p>
          </div>
        )}
      </header>

      <main>
        {/* 1. Asymmetric Kinfolk-inspired Hero */}
        <section
          id="inicio"
          className="relative paper-texture border-b border-[#2A241E]/15"
        >
          <div className="mx-auto max-w-6xl px-5 pt-12 pb-16 md:px-8 md:pt-16 md:pb-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
              {/* Left editorial typography */}
              <div className="lg:col-span-6 min-w-0">
                <div className="flex items-center gap-3 mb-7">
                  <span className="h-px w-8 bg-[#C87D6F]" />
                  <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#3F4E42]">
                    Estudio Botánico · Miraflores
                  </span>
                </div>

                <h1 className="font-fraunces font-normal text-[42px] sm:text-[56px] lg:text-[64px] leading-[1.03] tracking-[-0.025em] text-[#2A241E]">
                  Flores de estación compuestas con{" "}
                  <em className="italic text-[#3F4E42]">calma editorial</em>.
                </h1>

                <p className="mt-6 max-w-md text-[15px] leading-[1.7] text-[#2A241E]/75">
                  Arreglos orgánicos armados a pedido en nuestro taller de Miraflores.
                  Trabajamos tallos de corte local, cerámica en gres y papel de algodón
                  para regalos, bodas y talleres vivenciales con entrega express en Lima.
                </p>

                <div className="mt-9 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => scrollToSection("taller")}
                    className="inline-flex items-center gap-2.5 rounded-[2px] border border-[#3F4E42] bg-[#3F4E42] px-6 py-3.5 text-[12px] font-medium uppercase tracking-[0.1em] text-[#F5F0E8] transition hover:bg-[#313E34]"
                  >
                    <span>Armar mi ramo</span>
                    <ArrowDownRight className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToSection("coleccion")}
                    className="inline-flex items-center gap-2 border-b border-[#2A241E]/35 pb-1 text-[12px] uppercase tracking-[0.09em] text-[#2A241E] transition hover:border-[#C87D6F] hover:text-[#C87D6F]"
                  >
                    Ver colección de verano
                  </button>
                </div>

                {/* Editorial metadata rule */}
                <div className="mt-12 grid grid-cols-3 gap-4 border-t border-[#2A241E]/15 pt-5">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#2A241E]/50">
                      Despacho hoy
                    </p>
                    <p className="mt-1 font-fraunces text-[16px] text-[#2A241E]">
                      Hasta 16:00
                    </p>
                  </div>
                  <div className="border-l border-[#2A241E]/12 pl-4">
                    <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#2A241E]/50">
                      Desde
                    </p>
                    <p className="mt-1 font-fraunces text-[16px] text-[#2A241E] tabular-nums">
                      S/ 95
                    </p>
                  </div>
                  <div className="border-l border-[#2A241E]/12 pl-4">
                    <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#2A241E]/50">
                      Tarjetas
                    </p>
                    <p className="mt-1 font-fraunces text-[16px] text-[#2A241E]">
                      Algodón 300 g
                    </p>
                  </div>
                </div>
              </div>

              {/* Right framed botanical photograph with gentle offset border */}
              <div className="lg:col-span-6 lg:pl-8 min-w-0">
                <figure className="mx-auto max-w-[460px]">
                  <div className="relative pr-3 pb-3">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute top-3 right-0 bottom-0 left-3 border border-[#3F4E42]/35 rounded-none"
                    />
                    <div className="relative border border-[#2A241E]/15 bg-[#EAE3D7] p-2.5">
                      <div className="aspect-[4/5] w-full overflow-hidden bg-[#E5DDD0]">
                        <img
                          src="/images/projects/alore-diseno-floral.webp"
                          alt="Arreglo botánico de temporada compuesto por Alore Diseño Floral en Miraflores"
                          className="h-full w-full object-cover object-center"
                        />
                      </div>
                    </div>
                  </div>
                  <figcaption className="mt-3 flex items-center justify-between gap-4 font-mono text-[10px] uppercase tracking-[0.16em] text-[#2A241E]/60">
                    <span>TEMPORADA DE VERANO · LIMA</span>
                    <span>LÁM. 02</span>
                  </figcaption>
                </figure>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Interactive Custom Bouquet Configurator (Taller de Ramo) */}
        <section
          id="taller"
          className="scroll-mt-16 border-b border-[#2A241E]/15 bg-[#F5F0E8]"
        >
          <div className="mx-auto max-w-6xl px-5 py-16 md:px-8 md:py-24">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#2A241E]/15 pb-8">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#C87D6F]">
                  01 · Configurador en vivo
                </p>
                <h2 className="mt-2 font-fraunces font-normal text-[36px] sm:text-[44px] leading-[1.08] tracking-[-0.02em]">
                  Taller de <em className="italic text-[#3F4E42]">Ramo</em>
                </h2>
              </div>
              <p className="max-w-sm text-[14px] leading-[1.65] text-[#2A241E]/70">
                Elige ocasión, volumen, paleta de temporada y dedicatoria impresa en
                papel de algodón. El despacho express se calcula al instante por distrito.
              </p>
            </div>

            {loadedPresetLabel && !confirmation && (
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border border-[#3F4E42]/30 bg-[#3F4E42]/[0.06] px-4 py-2.5 text-[13px] text-[#3F4E42]">
                <span className="inline-flex items-center gap-2">
                  <Sparkles className="h-3.5 w-3.5 shrink-0" />
                  <span>
                    Preajuste cargado en taller: <strong>{loadedPresetLabel}</strong>
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => setLoadedPresetLabel(null)}
                  className="font-mono text-[10px] uppercase tracking-[0.14em] underline underline-offset-4 hover:text-[#2A241E]"
                >
                  Ocultar
                </button>
              </div>
            )}

            <form
              onSubmit={handleSubmitOrder}
              className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start"
            >
              {/* Left column: Builder steps */}
              <div className="lg:col-span-7 min-w-0 space-y-10">
                {/* Step 1: Occasion */}
                <fieldset>
                  <legend className="mb-4 flex w-full items-baseline justify-between border-b border-[#2A241E]/12 pb-2">
                    <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#2A241E]/65">
                      I. Ocasión
                    </span>
                    <span className="text-[12px] italic font-fraunces text-[#3F4E42]">
                      {activeOccasion.note}
                    </span>
                  </legend>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {OCCASIONS.map((item) => {
                      const active = item.id === occasion;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            setOccasion(item.id);
                            setConfirmation(null);
                            setLoadedPresetLabel(null);
                          }}
                          className={`rounded-[2px] border px-3 py-3 text-left text-[13px] transition ${
                            active
                              ? "border-[#3F4E42] bg-[#3F4E42] text-[#F5F0E8]"
                              : "border-[#2A241E]/15 bg-transparent text-[#2A241E] hover:border-[#3F4E42]/50"
                          }`}
                        >
                          <span className="block font-medium">{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                {/* Step 2: Size */}
                <fieldset>
                  <legend className="mb-4 flex w-full items-baseline justify-between border-b border-[#2A241E]/12 pb-2">
                    <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#2A241E]/65">
                      II. Tamaño y volumen
                    </span>
                    <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#2A241E]/55 tabular-nums">
                      Altura aprox. {activeSize.height}
                    </span>
                  </legend>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {SIZES.map((item) => {
                      const active = item.id === size;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            setSize(item.id);
                            setConfirmation(null);
                            setLoadedPresetLabel(null);
                          }}
                          className={`rounded-[2px] border p-4 text-left transition ${
                            active
                              ? "border-[#3F4E42] bg-[#3F4E42]/[0.07]"
                              : "border-[#2A241E]/15 bg-[#FAF7F2]/60 hover:border-[#3F4E42]/45"
                          }`}
                        >
                          <div className="flex items-baseline justify-between gap-3">
                            <span className="font-fraunces text-[20px] text-[#2A241E]">
                              {item.label}
                            </span>
                            <span className="font-mono text-[12px] text-[#3F4E42] tabular-nums">
                              {formatPEN(item.price)}
                            </span>
                          </div>
                          <div className="mt-1.5 flex items-center justify-between text-[12px] text-[#2A241E]/60">
                            <span>{item.stems}</span>
                            <span className="font-mono text-[10px] tabular-nums">
                              {item.height}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                {/* Step 3: Botanical Palette */}
                <fieldset>
                  <legend className="mb-4 flex w-full items-baseline justify-between border-b border-[#2A241E]/12 pb-2">
                    <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#2A241E]/65">
                      III. Paleta botánica
                    </span>
                    <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#3F4E42]">
                      {activePalette.code}
                    </span>
                  </legend>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {PALETTES.map((pal) => {
                      const active = pal.id === paletteId;
                      return (
                        <button
                          key={pal.id}
                          type="button"
                          onClick={() => {
                            setPaletteId(pal.id);
                            setConfirmation(null);
                            setLoadedPresetLabel(null);
                          }}
                          className={`rounded-[2px] border p-4 text-left transition ${
                            active
                              ? "border-[#3F4E42] bg-[#FAF7F2]"
                              : "border-[#2A241E]/15 bg-transparent hover:border-[#3F4E42]/45"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-fraunces text-[18px] text-[#2A241E]">
                              {pal.label}
                            </span>
                            <span className="font-mono text-[10px] tracking-[0.12em] text-[#2A241E]/50">
                              {pal.code}
                            </span>
                          </div>
                          {/* Color swatch bar */}
                          <div className="mt-3 flex h-3 w-full overflow-hidden border border-[#2A241E]/15">
                            <span
                              className="flex-1"
                              style={{ backgroundColor: pal.colors.primary }}
                            />
                            <span
                              className="flex-1"
                              style={{ backgroundColor: pal.colors.secondary }}
                            />
                            <span
                              className="flex-1"
                              style={{ backgroundColor: pal.colors.light }}
                            />
                            <span
                              className="flex-1"
                              style={{ backgroundColor: pal.colors.foliage }}
                            />
                          </div>
                          <p className="mt-2.5 text-[12px] leading-[1.5] text-[#2A241E]/65">
                            {pal.description}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                {/* Step 4: Extras */}
                <fieldset>
                  <legend className="mb-4 flex w-full items-baseline justify-between border-b border-[#2A241E]/12 pb-2">
                    <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#2A241E]/65">
                      IV. Detalles opcionales
                    </span>
                    <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#2A241E]/50">
                      {extras.length} {extras.length === 1 ? "seleccionado" : "seleccionados"}
                    </span>
                  </legend>
                  <div className="divide-y divide-[#2A241E]/12 border border-[#2A241E]/15 bg-[#FAF7F2]/50">
                    {EXTRAS.map((item) => {
                      const checked = extras.includes(item.id);
                      return (
                        <label
                          key={item.id}
                          className={`flex cursor-pointer items-center justify-between gap-4 px-4 py-3.5 transition ${
                            checked ? "bg-[#3F4E42]/[0.06]" : "hover:bg-[#2A241E]/[0.02]"
                          }`}
                        >
                          <span className="flex items-start gap-3 min-w-0">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleExtra(item.id)}
                              className="sr-only"
                            />
                            <span
                              aria-hidden="true"
                              className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-[2px] border transition ${
                                checked
                                  ? "border-[#3F4E42] bg-[#3F4E42] text-[#F5F0E8]"
                                  : "border-[#2A241E]/35 bg-[#F5F0E8]"
                              }`}
                            >
                              {checked && <Check className="h-3 w-3 stroke-[2.5]" />}
                            </span>
                            <span className="min-w-0">
                              <span className="block text-[14px] font-medium text-[#2A241E]">
                                {item.label}
                              </span>
                              <span className="block text-[12px] text-[#2A241E]/60">
                                {item.detail}
                              </span>
                            </span>
                          </span>
                          <span className="font-mono text-[12px] text-[#3F4E42] whitespace-nowrap tabular-nums">
                            +{formatPEN(item.price)}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>

                {/* Step 5: Delivery district, window & letterpress card */}
                <div className="space-y-6">
                  <div className="flex items-baseline justify-between border-b border-[#2A241E]/12 pb-2">
                    <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#2A241E]/65">
                      V. Despacho y dedicatoria
                    </span>
                    <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#2A241E]/55">
                      Lima Metropolitana
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="alore-district"
                        className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.14em] text-[#2A241E]/65"
                      >
                        Distrito de entrega
                      </label>
                      <select
                        id="alore-district"
                        value={districtName}
                        onChange={(event) => {
                          setDistrictName(event.target.value);
                          setConfirmation(null);
                        }}
                        className="w-full rounded-[2px] border border-[#2A241E]/25 bg-[#FAF7F2] px-3.5 py-2.5 text-[14px] text-[#2A241E] focus:border-[#3F4E42] focus:outline-none"
                      >
                        {DISTRICTS.map((dist) => (
                          <option key={dist.name} value={dist.name}>
                            {dist.name} — {formatPEN(dist.fee)} ({dist.eta})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="alore-recipient"
                        className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.14em] text-[#2A241E]/65"
                      >
                        Para (opcional)
                      </label>
                      <input
                        id="alore-recipient"
                        type="text"
                        maxLength={48}
                        value={recipient}
                        onChange={(event) => {
                          setRecipient(event.target.value);
                          setConfirmation(null);
                        }}
                        placeholder="Ej. Valeria"
                        className="w-full rounded-[2px] border border-[#2A241E]/25 bg-[#FAF7F2] px-3.5 py-2.5 text-[14px] text-[#2A241E] placeholder:text-[#2A241E]/35 focus:border-[#3F4E42] focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Delivery window */}
                  <div>
                    <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#2A241E]/65">
                      Franja horaria
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      {DELIVERY_WINDOWS.map((win) => {
                        const active = win.id === deliveryWindow;
                        return (
                          <button
                            key={win.id}
                            type="button"
                            onClick={() => {
                              setDeliveryWindow(win.id);
                              setConfirmation(null);
                            }}
                            className={`rounded-[2px] border px-3 py-2.5 text-left transition ${
                              active
                                ? "border-[#3F4E42] bg-[#3F4E42] text-[#F5F0E8]"
                                : "border-[#2A241E]/15 bg-transparent text-[#2A241E] hover:border-[#3F4E42]/45"
                            }`}
                          >
                            <span className="block text-[12px] font-medium">{win.label}</span>
                            <span
                              className={`mt-0.5 block font-mono text-[10px] ${
                                active ? "text-[#F5F0E8]/75" : "text-[#2A241E]/55"
                              }`}
                            >
                              {win.id === "express" ? activeDistrict.eta : win.range}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Card message */}
                  <div>
                    <div className="mb-1.5 flex items-center justify-between">
                      <label
                        htmlFor="alore-message"
                        className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#2A241E]/65"
                      >
                        Mensaje para la tarjeta de algodón
                      </label>
                      <span className="font-mono text-[10px] text-[#2A241E]/50 tabular-nums">
                        {cardMessage.length}/140
                      </span>
                    </div>
                    <textarea
                      id="alore-message"
                      rows={3}
                      maxLength={140}
                      value={cardMessage}
                      onChange={(event) => {
                        setCardMessage(event.target.value);
                        setConfirmation(null);
                      }}
                      placeholder="Escribe una dedicatoria breve..."
                      className="w-full resize-none rounded-[2px] border border-[#2A241E]/25 bg-[#FAF7F2] px-3.5 py-2.5 text-[14px] leading-[1.6] text-[#2A241E] placeholder:text-[#2A241E]/35 focus:border-[#3F4E42] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Right column: Live SVG bouquet composition + cotton letterpress card + summary */}
              <div className="lg:col-span-5 min-w-0 lg:sticky lg:top-24 space-y-6">
                {/* Botanical plate preview */}
                <div className="border border-[#2A241E]/15 bg-[#EFE9DD] paper-texture p-5">
                  <div className="mb-3 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.15em] text-[#2A241E]/60">
                    <span>
                      {activePalette.code} · {activePalette.label}
                    </span>
                    <span className="tabular-nums">{activeSize.stems}</span>
                  </div>

                  <div className="flex items-center justify-center bg-[#FAF7F1]/75 border border-[#2A241E]/10 px-2 py-3">
                    <BotanicalIllustration
                      palette={activePalette}
                      bloomTier={activeSize.bloomTier}
                      scale={activeSize.scale}
                      showVase={extras.includes("florero-gres")}
                      showCandle={extras.includes("vela-soya")}
                      showRibbon={extras.includes("lazo-seda")}
                    />
                  </div>

                  {/* Species legend */}
                  <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-1.5 border-t border-[#2A241E]/12 pt-3">
                    {activePalette.species.map((sp, idx) => {
                      const dotColor = [
                        activePalette.colors.primary,
                        activePalette.colors.secondary,
                        activePalette.colors.light,
                        activePalette.colors.foliage,
                      ][idx];
                      return (
                        <div
                          key={sp}
                          className="flex items-center gap-2 text-[11px] text-[#2A241E]/75"
                        >
                          <span
                            className="h-2.5 w-2.5 shrink-0 border border-[#2A241E]/25"
                            style={{ backgroundColor: dotColor }}
                          />
                          <span className="truncate">{sp}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Live cotton letterpress card preview */}
                <div className="border border-[#2A241E]/15 bg-[#FAF7F1] p-4 shadow-[0_1px_0_rgba(42,36,30,0.06)]">
                  <div className="border border-[#2A241E]/12 px-5 py-6 text-center">
                    <div className="flex items-center justify-center gap-2 text-[#3F4E42]/70">
                      <span className="h-px w-5 bg-[#3F4E42]/30" />
                      <Leaf className="h-3 w-3" />
                      <span className="h-px w-5 bg-[#3F4E42]/30" />
                    </div>
                    <p className="mt-3 font-mono text-[9px] uppercase tracking-[0.2em] text-[#2A241E]/50">
                      {recipient.trim() ? `Para ${recipient.trim()}` : "Tarjeta en algodón 300 g"}
                    </p>
                    <p className="mt-3 min-h-[48px] font-fraunces italic text-[17px] leading-[1.45] text-[#2A241E] break-words">
                      “{cardMessage.trim() || "Tu dedicatoria impresa aparecerá aquí."}”
                    </p>
                    <p className="mt-4 font-fraunces italic text-[13px] tracking-[0.04em] text-[#2A241E]/45">
                      — Alore, Miraflores
                    </p>
                  </div>
                </div>

                {/* Live total & Submit OR Dispatch confirmation */}
                {confirmation ? (
                  <div
                    role="status"
                    aria-live="polite"
                    className="border border-[#3F4E42] bg-[#FAF7F1] p-5 space-y-4"
                  >
                    <div className="flex items-start justify-between gap-3 border-b border-[#2A241E]/12 pb-3">
                      <div>
                        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#3F4E42]">
                          Despacho registrado
                        </p>
                        <p className="mt-1 font-fraunces text-[22px] text-[#2A241E]">
                          Pedido {confirmation.code}
                        </p>
                      </div>
                      <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#3F4E42] text-[#F5F0E8]">
                        <Check className="h-4 w-4" />
                      </span>
                    </div>

                    <dl className="space-y-2 text-[13px]">
                      <div className="flex justify-between gap-3">
                        <dt className="text-[#2A241E]/60">Composición</dt>
                        <dd className="text-right font-medium text-[#2A241E]">
                          {confirmation.size} · {confirmation.palette}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="text-[#2A241E]/60">Ocasión</dt>
                        <dd className="text-right text-[#2A241E]">{confirmation.occasion}</dd>
                      </div>
                      {confirmation.extras.length > 0 && (
                        <div className="flex justify-between gap-3">
                          <dt className="text-[#2A241E]/60">Extras</dt>
                          <dd className="text-right text-[#2A241E]">
                            {confirmation.extras.join(", ")}
                          </dd>
                        </div>
                      )}
                      <div className="flex justify-between gap-3">
                        <dt className="text-[#2A241E]/60">Destino</dt>
                        <dd className="text-right text-[#2A241E]">
                          {confirmation.district} · {confirmation.windowLabel} ({confirmation.windowRange})
                        </dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="text-[#2A241E]/60">Destinatario</dt>
                        <dd className="text-right text-[#2A241E]">{confirmation.recipient}</dd>
                      </div>
                      <div className="flex justify-between gap-3 border-t border-[#2A241E]/12 pt-2.5 font-medium">
                        <dt className="text-[#2A241E]">Total estimado</dt>
                        <dd className="font-fraunces text-[20px] text-[#3F4E42] tabular-nums">
                          {formatPEN(confirmation.total)}
                        </dd>
                      </div>
                    </dl>

                    <p className="text-[11px] leading-[1.5] text-[#2A241E]/55">
                      Simulación de despacho express para este caso de estudio. No se ha
                      realizado ningún cobro real.
                    </p>

                    <button
                      type="button"
                      onClick={() => setConfirmation(null)}
                      className="w-full rounded-[2px] border border-[#2A241E]/25 px-4 py-2.5 text-[11px] uppercase tracking-[0.12em] text-[#2A241E] transition hover:border-[#3F4E42] hover:bg-[#3F4E42]/5"
                    >
                      Editar composición
                    </button>
                  </div>
                ) : (
                  <div className="border border-[#2A241E]/15 bg-[#FAF7F1] p-5 space-y-4">
                    <dl className="space-y-2 text-[13px]">
                      <div className="flex justify-between">
                        <dt className="text-[#2A241E]/65">
                          Ramo {activeSize.label} ({activeOccasion.label})
                        </dt>
                        <dd className="font-mono text-[#2A241E] tabular-nums">
                          {formatPEN(activeSize.price)}
                        </dd>
                      </div>
                      {extras.length > 0 && (
                        <div className="flex justify-between">
                          <dt className="text-[#2A241E]/65">
                            Extras ({extras.length})
                          </dt>
                          <dd className="font-mono text-[#2A241E] tabular-nums">
                            {formatPEN(extrasSubtotal)}
                          </dd>
                        </div>
                      )}
                      <div className="flex justify-between">
                        <dt className="text-[#2A241E]/65">
                          Delivery express · {activeDistrict.name}
                        </dt>
                        <dd className="font-mono text-[#2A241E] tabular-nums">
                          {formatPEN(activeDistrict.fee)}
                        </dd>
                      </div>
                      <div className="flex items-baseline justify-between border-t border-[#2A241E]/15 pt-3">
                        <dt className="font-mono text-[11px] uppercase tracking-[0.15em] text-[#2A241E]/75">
                          Total
                        </dt>
                        <dd className="font-fraunces text-[28px] leading-none text-[#2A241E] tabular-nums">
                          {formatPEN(grandTotal)}
                        </dd>
                      </div>
                    </dl>

                    <button
                      type="submit"
                      className="w-full rounded-[2px] border border-[#3F4E42] bg-[#3F4E42] px-5 py-3.5 text-[12px] font-medium uppercase tracking-[0.12em] text-[#F5F0E8] transition hover:bg-[#313E34]"
                    >
                      Confirmar pedido express · {formatPEN(grandTotal)}
                    </button>

                    <p className="flex items-center justify-center gap-1.5 text-[11px] text-[#2A241E]/55">
                      <Clock className="h-3 w-3 shrink-0" />
                      <span>
                        {activeWindow.label}:{" "}
                        {activeWindow.id === "express"
                          ? activeDistrict.eta
                          : activeWindow.range}
                      </span>
                    </p>
                  </div>
                )}
              </div>
            </form>
          </div>
        </section>

        {/* 3. Seasonal Collection Grid (4 presets) */}
        <section
          id="coleccion"
          className="scroll-mt-16 border-b border-[#2A241E]/15 bg-[#EFE9DD]/55 paper-texture"
        >
          <div className="mx-auto max-w-6xl px-5 py-16 md:px-8 md:py-24">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#2A241E]/15 pb-8">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#3F4E42]">
                  02 · Edición limitada
                </p>
                <h2 className="mt-2 font-fraunces font-normal text-[36px] sm:text-[44px] leading-[1.08] tracking-[-0.02em]">
                  Colección de <em className="italic text-[#C87D6F]">temporada</em>
                </h2>
              </div>
              <p className="max-w-sm text-[14px] leading-[1.65] text-[#2A241E]/70">
                Cuatro arreglos de la casa listos para cargar en el taller, personalizar
                con extras y acompañar con tu tarjeta en algodón.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-l border-t border-[#2A241E]/15">
              {COLLECTION.map((preset) => {
                const pal = PALETTES.find((p) => p.id === preset.palette) ?? PALETTES[0];
                const sz = SIZES.find((s) => s.id === preset.size) ?? SIZES[1];
                const price = sz.price + getExtrasTotal(preset.extras);
                return (
                  <article
                    key={preset.id}
                    className="flex flex-col justify-between border-r border-b border-[#2A241E]/15 bg-[#F5F0E8] p-5 transition hover:bg-[#FAF7F1]"
                  >
                    <div>
                      <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-[#2A241E]/55">
                        <span>{preset.edition}</span>
                        <span className="tabular-nums">{formatPEN(price)}</span>
                      </div>

                      <div className="mt-4 flex aspect-[4/4] w-full items-center justify-center border border-[#2A241E]/10 bg-[#EFE9DD]/70 p-2">
                        <BotanicalIllustration
                          palette={pal}
                          bloomTier={sz.bloomTier}
                          scale={sz.scale}
                          showVase={preset.extras.includes("florero-gres")}
                          showCandle={preset.extras.includes("vela-soya")}
                          showRibbon={preset.extras.includes("lazo-seda")}
                          compact
                        />
                      </div>

                      <h3 className="mt-5 font-fraunces text-[21px] leading-[1.2] text-[#2A241E]">
                        {preset.name}
                      </h3>
                      <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.12em] text-[#C87D6F]">
                        {preset.subtitle}
                      </p>
                      <p className="mt-3 text-[13px] leading-[1.6] text-[#2A241E]/70">
                        {preset.notes}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => loadPreset(preset)}
                      className="mt-6 flex w-full items-center justify-between border-t border-[#2A241E]/15 pt-3.5 text-[11px] font-medium uppercase tracking-[0.11em] text-[#3F4E42] transition hover:text-[#C87D6F]"
                    >
                      <span>Cargar en taller</span>
                      <ArrowDownRight className="h-3.5 w-3.5" />
                    </button>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* 4. Interactive Flower Care Guide Tabs */}
        <section
          id="cuidado"
          className="scroll-mt-16 border-b border-[#2A241E]/15 bg-[#F5F0E8]"
        >
          <div className="mx-auto max-w-6xl px-5 py-16 md:px-8 md:py-24">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#2A241E]/15 pb-8">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#3F4E42]">
                  03 · Archivo post-entrega
                </p>
                <h2 className="mt-2 font-fraunces font-normal text-[36px] sm:text-[44px] leading-[1.08] tracking-[-0.02em]">
                  Guía de <em className="italic text-[#3F4E42]">cuidado</em>
                </h2>
              </div>
              <p className="max-w-sm text-[14px] leading-[1.65] text-[#2A241E]/70">
                Cada flor responde distinto a la humedad y la luz de Lima. Consulta la
                ficha para alargar la vida de tu arreglo en casa.
              </p>
            </div>

            {/* Tabs */}
            <div
              role="tablist"
              aria-label="Guía de cuidado por especie"
              className="mt-8 flex flex-wrap gap-0 border-b border-[#2A241E]/15"
            >
              {CARE_GUIDES.map((guide) => {
                const selected = guide.id === activeCareTab;
                return (
                  <button
                    key={guide.id}
                    type="button"
                    role="tab"
                    id={`tab-${guide.id}`}
                    aria-selected={selected}
                    aria-controls={`panel-${guide.id}`}
                    onClick={() => setActiveCareTab(guide.id)}
                    className={`-mb-px border-b-2 px-4 sm:px-6 py-3.5 text-[13px] transition whitespace-nowrap ${
                      selected
                        ? "border-[#3F4E42] text-[#2A241E] font-medium"
                        : "border-transparent text-[#2A241E]/55 hover:text-[#2A241E]"
                    }`}
                  >
                    {guide.label}
                  </button>
                );
              })}
            </div>

            {/* Active Tab Panel */}
            <div
              role="tabpanel"
              id={`panel-${activeCare.id}`}
              aria-labelledby={`tab-${activeCare.id}`}
              className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start"
            >
              <div className="lg:col-span-5 min-w-0 space-y-6">
                <div className="flex items-start gap-4">
                  <div className="border border-[#2A241E]/15 bg-[#EFE9DD] p-2">
                    <CareVignette tab={activeCare.id} />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-fraunces text-[28px] leading-[1.15] text-[#2A241E]">
                      {activeCare.label}
                    </h3>
                    <p className="mt-1 font-fraunces italic text-[15px] text-[#C87D6F]">
                      {activeCare.latin}
                    </p>
                  </div>
                </div>

                <p className="text-[14px] leading-[1.7] text-[#2A241E]/78">
                  {activeCare.summary}
                </p>

                {/* Cadence / Light / Climate quick specs */}
                <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-3 border-t border-b border-[#2A241E]/15 py-4">
                  <div className="flex items-center gap-3">
                    <Droplets className="h-4 w-4 shrink-0 text-[#3F4E42]" />
                    <div className="min-w-0">
                      <span className="block font-mono text-[9px] uppercase tracking-[0.14em] text-[#2A241E]/50">
                        Riego / agua
                      </span>
                      <span className="block text-[13px] font-medium text-[#2A241E]">
                        {activeCare.watering}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Sun className="h-4 w-4 shrink-0 text-[#C87D6F]" />
                    <div className="min-w-0">
                      <span className="block font-mono text-[9px] uppercase tracking-[0.14em] text-[#2A241E]/50">
                        Luz ideal
                      </span>
                      <span className="block text-[13px] font-medium text-[#2A241E]">
                        {activeCare.light}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Thermometer className="h-4 w-4 shrink-0 text-[#3F4E42]" />
                    <div className="min-w-0">
                      <span className="block font-mono text-[9px] uppercase tracking-[0.14em] text-[#2A241E]/50">
                        Temperatura
                      </span>
                      <span className="block text-[13px] font-medium text-[#2A241E]">
                        {activeCare.climate}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 min-w-0 space-y-8">
                {/* Longevity bars */}
                <div className="border border-[#2A241E]/15 bg-[#FAF7F1] p-5 sm:p-6 space-y-5">
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#2A241E]/55">
                    Indicadores de conservación
                  </p>
                  {activeCare.metrics.map((metric) => (
                    <div key={metric.label} className="space-y-1.5">
                      <div className="flex items-baseline justify-between gap-4 text-[13px]">
                        <span className="text-[#2A241E]/80">{metric.label}</span>
                        <span className="font-mono text-[11px] text-[#3F4E42] tabular-nums">
                          {metric.valueLabel}
                        </span>
                      </div>
                      <div className="h-2 w-full bg-[#2A241E]/10">
                        <div
                          className="h-full transition-all duration-300"
                          style={{
                            width: `${metric.percent}%`,
                            backgroundColor:
                              metric.tone === "sage" ? "#3F4E42" : "#C87D6F",
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {/* 3 ritual steps */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                  {activeCare.steps.map((step) => (
                    <div key={step.index} className="border-t border-[#2A241E]/20 pt-3">
                      <span className="font-mono text-[10px] tracking-[0.16em] text-[#C87D6F]">
                        {step.index}
                      </span>
                      <h4 className="mt-1.5 font-fraunces text-[18px] leading-[1.25] text-[#2A241E]">
                        {step.title}
                      </h4>
                      <p className="mt-2 text-[13px] leading-[1.6] text-[#2A241E]/70">
                        {step.detail}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="border-l-2 border-[#C87D6F] bg-[#EFE9DD]/70 px-4 py-3 text-[13px] leading-[1.6] text-[#2A241E]/80">
                  <strong className="font-medium text-[#2A241E]">Nota de Lima: </strong>
                  {activeCare.limaTip}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 5. Calm editorial studio & footer */}
        <footer
          id="estudio"
          className="scroll-mt-16 bg-[#EFE9DD] paper-texture text-[#2A241E] pb-24"
        >
          <div className="mx-auto max-w-6xl px-5 pt-16 pb-10 md:px-8 md:pt-20">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-14 border-b border-[#2A241E]/15">
              <div className="md:col-span-5">
                <span className="font-fraunces italic text-[36px] leading-none text-[#2A241E]">
                  Alore
                </span>
                <p className="mt-4 max-w-sm text-[14px] leading-[1.7] text-[#2A241E]/72">
                  Estudio botánico contemporáneo en Miraflores. Arreglos de temporada,
                  dirección floral para bodas íntimas, talleres vivenciales y detalles
                  en cerámica utilitaria.
                </p>
              </div>

              <div className="md:col-span-3 space-y-2.5">
                <h3 className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#3F4E42]">
                  Horario de estudio
                </h3>
                <p className="text-[13px] text-[#2A241E]/80">
                  Lunes a sábado · 09:30 – 19:00
                </p>
                <p className="text-[13px] text-[#2A241E]/80">
                  Domingos · 10:00 – 15:00
                </p>
                <p className="pt-1 font-mono text-[10px] uppercase tracking-[0.12em] text-[#C87D6F]">
                  Pedidos hoy hasta las 16:00
                </p>
              </div>

              <div className="md:col-span-4 space-y-2.5">
                <h3 className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#3F4E42]">
                  Delivery express en Lima
                </h3>
                <p className="flex items-start gap-2 text-[13px] leading-[1.6] text-[#2A241E]/80">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#3F4E42]" />
                  <span>
                    Miraflores, Barranco, San Isidro, Lince, Surco y La Molina.
                    Otros distritos bajo coordinación previa.
                  </span>
                </p>
                <p className="text-[12px] text-[#2A241E]/60">
                  Consultas de bodas y talleres: hola@alorefloral.pe
                </p>
              </div>
            </div>

            <div className="mt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[11px] text-[#2A241E]/55">
              <p className="font-mono uppercase tracking-[0.12em]">
                Alore Diseño Floral · Miraflores, Lima
              </p>
              <p>
                Concepto de rediseño funcional — Caso de estudio de portafolio
              </p>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}

export default AloreFloralSite;
