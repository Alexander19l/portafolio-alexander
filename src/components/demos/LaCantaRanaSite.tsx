"use client";

import React, { useId, useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  Check,
  Clock,
  Flame,
  GlassWater,
  MapPin,
  Menu,
  Minus,
  Phone,
  Plus,
  RotateCcw,
  Sparkles,
  Ticket,
  Trash2,
  Users,
  UtensilsCrossed,
  X,
} from "lucide-react";

type DishCategory =
  | "Cebiches"
  | "Tiraditos"
  | "Calientes"
  | "Para brindar";

type CategoryFilter = "Todo" | DishCategory;
type SpiceLevel = "Suave" | "Picante" | "Bravo";
type SpiceFilter = "Todos" | SpiceLevel;
type PartySizeOption = "2" | "4" | "6" | "8+";
type SeatingOption = "Salón principal" | "Terraza" | "Barra";
type TicketStatus = "waiting" | "soon" | "ready";

interface Dish {
  id: string;
  name: string;
  category: DishCategory;
  spice: SpiceLevel;
  spiceDots: 0 | 1 | 2 | 3;
  spiceLabel: string;
  price: number;
  description: string;
  shareable?: boolean;
  signature?: boolean;
  portionNote: string;
}

interface TableItem {
  dishId: string;
  qty: number;
}

interface QueueTicket {
  code: string;
  dinerName: string;
  partySize: PartySizeOption;
  seating: SeatingOption;
  phone: string;
  estimatedWait: number;
  partiesAhead: number;
  mesaTotal: number | null;
  mesaPerPerson: number | null;
}

interface SeatingMeta {
  id: SeatingOption;
  shortLabel: string;
  vibe: string;
  baseWait: number;
  baseAhead: number;
  capacityNote: string;
}

const FONT_DISPLAY: React.CSSProperties = {
  fontFamily: "var(--font-archivo), sans-serif",
};

const FONT_BODY: React.CSSProperties = {
  fontFamily: "var(--font-jakarta), sans-serif",
};

const FONT_MONO: React.CSSProperties = {
  fontFamily: "var(--font-mono), monospace",
};

const CATEGORY_FILTERS: CategoryFilter[] = [
  "Todo",
  "Cebiches",
  "Tiraditos",
  "Calientes",
  "Para brindar",
];

const SPICE_FILTERS: SpiceFilter[] = ["Todos", "Suave", "Picante", "Bravo"];

const PARTY_OPTIONS: PartySizeOption[] = ["2", "4", "6", "8+"];

const QUICK_DINER_COUNTS: number[] = [2, 4, 6, 8, 12];

const SEATING_OPTIONS: SeatingMeta[] = [
  {
    id: "Salón principal",
    shortLabel: "Salón",
    vibe: "Casona bohemia, camisetas y murmullo criollo",
    baseWait: 12,
    baseAhead: 3,
    capacityNote: "Ideal para grupos de 4 a 8+",
  },
  {
    id: "Terraza",
    shortLabel: "Terraza",
    vibe: "Sol barranquino frente a la esquina de Génova",
    baseWait: 20,
    baseAhead: 5,
    capacityNote: "La más pedida entre 12:30 y 14:30",
  },
  {
    id: "Barra",
    shortLabel: "Barra",
    vibe: "Trato directo con el cebichero y salida rápida",
    baseWait: 6,
    baseAhead: 1,
    capacityNote: "Rotación veloz para 1 a 2 personas",
  },
];

const PARTY_EXTRA_WAIT: Record<PartySizeOption, number> = {
  "2": 0,
  "4": 6,
  "6": 14,
  "8+": 24,
};

const PARTY_EXTRA_AHEAD: Record<PartySizeOption, number> = {
  "2": 0,
  "4": 1,
  "6": 2,
  "8+": 3,
};

const MENU_DISHES: Dish[] = [
  {
    id: "cebiche-clasico",
    name: "Cebiche Clásico",
    category: "Cebiches",
    spice: "Suave",
    spiceDots: 1,
    spiceLabel: "Suave",
    price: 46,
    description:
      "Pesca blanca del día curada al instante con limón piurano, cebolla morada en pluma, camote glaseado y choclo desgranado.",
    signature: false,
    portionNote: "Individual generoso",
  },
  {
    id: "cebiche-canta-rana",
    name: "Cebiche La Canta Rana",
    category: "Cebiches",
    spice: "Bravo",
    spiceDots: 3,
    spiceLabel: "Bravo",
    price: 54,
    description:
      "La receta de la casa desde 1984: pescado fresco, toque de alcaparras, rocoto carretillero, ají limo y chalaquita crocante.",
    signature: true,
    portionNote: "Clásico desde 1984",
  },
  {
    id: "tiradito-aji-amarillo",
    name: "Tiradito al Ají Amarillo",
    category: "Tiraditos",
    spice: "Picante",
    spiceDots: 2,
    spiceLabel: "Picante",
    price: 48,
    description:
      "Finas láminas de pesca del alba bañadas en crema tersa de ají amarillo, punto ácido de limón verde y maíz chulpi tostado.",
    portionNote: "Ideal para abrir mesa",
  },
  {
    id: "leche-de-tigre",
    name: "Leche de Tigre",
    category: "Tiraditos",
    spice: "Bravo",
    spiceDots: 3,
    spiceLabel: "Bravo",
    price: 32,
    description:
      "Concentrado bien frío con apio, kion, culantro y golpe franco de ají limo, servido con canchita serrana y chicharrón de pota.",
    portionNote: "Copa brava",
  },
  {
    id: "chicharron-calamar",
    name: "Chicharrón de Calamar",
    category: "Calientes",
    spice: "Suave",
    spiceDots: 1,
    spiceLabel: "Suave",
    price: 44,
    description:
      "Aros de calamar crocantes al momento sobre cama de yucas doradas, sarsa criolla fresca y tártara casera de la barra.",
    shareable: true,
    portionNote: "Al centro",
  },
  {
    id: "arroz-con-mariscos",
    name: "Arroz con Mariscos",
    category: "Calientes",
    spice: "Picante",
    spiceDots: 2,
    spiceLabel: "Picante",
    price: 52,
    description:
      "Arroz meloso en aderezo norteño de ají panca y amarillo con langostinos, conchas, calamar y un chorrito de vino blanco.",
    shareable: true,
    portionNote: "Para compartir",
  },
  {
    id: "jalea-mixta",
    name: "Jalea Mixta",
    category: "Calientes",
    spice: "Suave",
    spiceDots: 1,
    spiceLabel: "Suave",
    price: 62,
    description:
      "Fuente generosa para toda la mesa: pesca del día, calamar y langostinos crocantes coronados con sarsa criolla y yuca frita.",
    shareable: true,
    signature: true,
    portionNote: "Fuente al centro",
  },
  {
    id: "chilcano-pisco",
    name: "Chilcano de Pisco",
    category: "Para brindar",
    spice: "Suave",
    spiceDots: 0,
    spiceLabel: "Sin ají",
    price: 28,
    description:
      "Pisco acholado peruano, ginger ale bien helado, limón fresco y gotas de amargo de angostura en vaso alto con bastante hielo.",
    portionNote: "Copa helada",
  },
  {
    id: "cerveza-artesanal",
    name: "Cerveza Artesanal",
    category: "Para brindar",
    spice: "Suave",
    spiceDots: 0,
    spiceLabel: "Sin ají",
    price: 22,
    description:
      "Pinta barranquina de barril bien fría de perfil cítrico y ligero, pensada para bajar el rocoto y alargar la sobremesa.",
    portionNote: "Pinta 473 ml",
  },
];

const INITIAL_TABLE: TableItem[] = [
  { dishId: "cebiche-canta-rana", qty: 1 },
  { dishId: "tiradito-aji-amarillo", qty: 1 },
  { dishId: "chilcano-pisco", qty: 2 },
];

const PRESET_CLASSIC_TABLE: TableItem[] = [
  { dishId: "cebiche-canta-rana", qty: 1 },
  { dishId: "jalea-mixta", qty: 1 },
  { dishId: "arroz-con-mariscos", qty: 1 },
  { dishId: "chilcano-pisco", qty: 2 },
  { dishId: "cerveza-artesanal", qty: 2 },
];

function formatSoles(amount: number): string {
  const rounded = Math.round(amount * 100) / 100;
  return Number.isInteger(rounded)
    ? `S/ ${rounded}`
    : `S/ ${rounded.toFixed(2)}`;
}

function SpiceDots({
  dots,
  label,
  tone = "light",
}: {
  dots: 0 | 1 | 2 | 3;
  label: string;
  tone?: "light" | "dark";
}) {
  const activeColor =
    dots === 3
      ? "bg-[#B23A2E]"
      : dots === 2
        ? "bg-[#E09F3E]"
        : dots === 1
          ? "bg-[#1B4965]"
          : "bg-transparent";

  const borderClass =
    tone === "dark" ? "border-[#FAF6EE]" : "border-[#1B4965]";

  const textClass =
    tone === "dark"
      ? "text-[#FAF6EE]"
      : dots === 3
        ? "text-[#B23A2E]"
        : "text-[#1B4965]";

  return (
    <span className="inline-flex items-center gap-1.5">
      <span
        className="inline-flex items-center gap-1"
        aria-hidden="true"
      >
        {[1, 2, 3].map((idx) => {
          const isFilled = idx <= dots;
          return (
            <span
              key={idx}
              className={`h-2.5 w-2.5 rounded-full border-[1.5px] ${borderClass} ${
                isFilled
                  ? tone === "dark" && dots === 1
                    ? "bg-[#FAF6EE]"
                    : activeColor
                  : "bg-transparent opacity-35"
              }`}
            />
          );
        })}
      </span>
      <span
        style={FONT_MONO}
        className={`text-[10px] font-bold uppercase tracking-[0.08em] ${textClass}`}
      >
        {label}
      </span>
    </span>
  );
}

function calculateWaitMetrics(
  partySize: PartySizeOption,
  seating: SeatingOption,
  issuedCount: number
): { estimatedWait: number; partiesAhead: number } {
  const meta =
    SEATING_OPTIONS.find((item) => item.id === seating) ?? SEATING_OPTIONS[0];
  const barLargePenalty =
    seating === "Barra" && (partySize === "6" || partySize === "8+") ? 8 : 0;
  const estimatedWait =
    meta.baseWait + PARTY_EXTRA_WAIT[partySize] + barLargePenalty + issuedCount * 2;
  const partiesAhead =
    meta.baseAhead + PARTY_EXTRA_AHEAD[partySize] + issuedCount;

  return { estimatedWait, partiesAhead };
}

function mapDinersToPartyOption(diners: number): PartySizeOption {
  if (diners <= 2) return "2";
  if (diners <= 4) return "4";
  if (diners <= 6) return "6";
  return "8+";
}

export function LaCantaRanaSite() {
  const idPrefix = useId();
  const nameInputId = `${idPrefix}-diner-name`;
  const phoneInputId = `${idPrefix}-diner-phone`;

  // Header mobile drawer
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  // Carta Marina filters
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>("Todo");
  const [activeSpice, setActiveSpice] = useState<SpiceFilter>("Todos");

  // Mesa Criolla estimator
  const [tableItems, setTableItems] = useState<TableItem[]>(INITIAL_TABLE);
  const [diners, setDiners] = useState<number>(4);

  // Cola Virtual waitlist
  const [dinerName, setDinerName] = useState<string>("");
  const [partySize, setPartySize] = useState<PartySizeOption>("4");
  const [seating, setSeating] = useState<SeatingOption>("Salón principal");
  const [phone, setPhone] = useState<string>("");
  const [formError, setFormError] = useState<string>("");
  const [issuedCount, setIssuedCount] = useState<number>(0);
  const [ticket, setTicket] = useState<QueueTicket | null>(null);
  const [ticketStatus, setTicketStatus] = useState<TicketStatus>("waiting");
  const [simulatedAhead, setSimulatedAhead] = useState<number>(0);

  const dishMap = useMemo(() => {
    const map = new Map<string, Dish>();
    for (const dish of MENU_DISHES) {
      map.set(dish.id, dish);
    }
    return map;
  }, []);

  const qtyByDishId = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of tableItems) {
      map.set(item.dishId, item.qty);
    }
    return map;
  }, [tableItems]);

  const filteredDishes = useMemo(() => {
    return MENU_DISHES.filter((dish) => {
      const matchCategory =
        activeCategory === "Todo" || dish.category === activeCategory;
      const matchSpice =
        activeSpice === "Todos" || dish.spice === activeSpice;
      return matchCategory && matchSpice;
    });
  }, [activeCategory, activeSpice]);

  const tableSummary = useMemo(() => {
    let total = 0;
    let totalUnits = 0;
    let coldSubtotal = 0;
    let hotSubtotal = 0;
    let drinksSubtotal = 0;
    let hasJalea = false;
    let hasCebiche = false;
    let hasDrink = false;

    for (const item of tableItems) {
      const dish = dishMap.get(item.dishId);
      if (!dish) continue;
      const lineTotal = dish.price * item.qty;
      total += lineTotal;
      totalUnits += item.qty;

      if (dish.category === "Cebiches" || dish.category === "Tiraditos") {
        coldSubtotal += lineTotal;
      } else if (dish.category === "Calientes") {
        hotSubtotal += lineTotal;
      } else {
        drinksSubtotal += lineTotal;
      }

      if (dish.id === "jalea-mixta") hasJalea = true;
      if (dish.category === "Cebiches") hasCebiche = true;
      if (dish.category === "Para brindar") hasDrink = true;
    }

    const perPerson = diners > 0 ? total / diners : 0;

    return {
      total,
      totalUnits,
      coldSubtotal,
      hotSubtotal,
      drinksSubtotal,
      perPerson,
      hasJalea,
      hasCebiche,
      hasDrink,
    };
  }, [tableItems, dishMap, diners]);

  const pairingTip = useMemo((): {
    headline: string;
    detail: string;
    suggestedDishId: string | null;
    ctaLabel: string | null;
  } => {
    if (tableItems.length === 0) {
      return {
        headline: "Arranca con pesca fresca",
        detail:
          "Ideal sumar 1 Jalea Mixta al centro y acompañar con un cebiche bravo.",
        suggestedDishId: "jalea-mixta",
        ctaLabel: "+ Sumar Jalea Mixta",
      };
    }

    if (!tableSummary.hasJalea && diners >= 3) {
      return {
        headline: "Ideal sumar 1 Jalea Mixta al centro",
        detail: `Para ${diners} personas, una fuente crocante redondea la mesa y equilibra los fríos.`,
        suggestedDishId: "jalea-mixta",
        ctaLabel: "+ Sumar Jalea Mixta",
      };
    }

    if (!tableSummary.hasDrink) {
      return {
        headline: "Falta el brindis helado",
        detail:
          "Para bajar el rocoto y el ají limo, un Chilcano de Pisco bien frío nunca falla.",
        suggestedDishId: "chilcano-pisco",
        ctaLabel: "+ Sumar Chilcano",
      };
    }

    if (!tableSummary.hasCebiche) {
      return {
        headline: "La mesa pide el clásico",
        detail:
          "Suma 1 Cebiche La Canta Rana para sentir el limón piurano de Calle Génova.",
        suggestedDishId: "cebiche-canta-rana",
        ctaLabel: "+ Sumar Cebiche",
      };
    }

    if (tableSummary.totalUnits < Math.max(2, Math.ceil(diners * 0.75))) {
      return {
        headline: "Suma un caliente para compartir",
        detail: `Con ${diners} en mesa, un Arroz con Mariscos al centro evita que falte sobremesa.`,
        suggestedDishId: "arroz-con-mariscos",
        ctaLabel: "+ Sumar Arroz",
      };
    }

    return {
      headline: "Mesa criolla bien armada",
      detail: `Buen equilibrio entre fríos, calientes y brindis para ${diners} ${
        diners === 1 ? "persona" : "personas"
      }.`,
      suggestedDishId: null,
      ctaLabel: null,
    };
  }, [tableItems.length, tableSummary, diners]);

  const previewWait = useMemo(
    () => calculateWaitMetrics(partySize, seating, issuedCount),
    [partySize, seating, issuedCount]
  );

  function addDish(dishId: string) {
    setTableItems((prev) => {
      const existing = prev.find((item) => item.dishId === dishId);
      if (existing) {
        return prev.map((item) =>
          item.dishId === dishId ? { ...item, qty: item.qty + 1 } : item
        );
      }
      return [...prev, { dishId, qty: 1 }];
    });
  }

  function decrementDish(dishId: string) {
    setTableItems((prev) => {
      const existing = prev.find((item) => item.dishId === dishId);
      if (!existing) return prev;
      if (existing.qty <= 1) {
        return prev.filter((item) => item.dishId !== dishId);
      }
      return prev.map((item) =>
        item.dishId === dishId ? { ...item, qty: item.qty - 1 } : item
      );
    });
  }

  function removeDish(dishId: string) {
    setTableItems((prev) => prev.filter((item) => item.dishId !== dishId));
  }

  function clearTable() {
    setTableItems([]);
  }

  function loadClassicPreset() {
    setTableItems(PRESET_CLASSIC_TABLE);
    setDiners(4);
  }

  function handleSyncToWaitlist() {
    setPartySize(mapDinersToPartyOption(diners));
    if (diners >= 6 && seating === "Barra") {
      setSeating("Salón principal");
    }
    const target = document.getElementById("espera");
    if (target) {
      target.scrollIntoView({ behavior: "smooth" });
    }
  }

  function handleResetFilters() {
    setActiveCategory("Todo");
    setActiveSpice("Todos");
  }

  function handleWaitlistSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanedName = dinerName.trim();
    const numericPhone = phone.replace(/\D/g, "");

    if (cleanedName.length < 2) {
      setFormError("Escribe tu nombre para llamarte cuando se libere mesa.");
      return;
    }

    if (numericPhone.length < 7) {
      setFormError("Ingresa un número válido (mínimo 7 dígitos) para avisarte.");
      return;
    }

    setFormError("");
    const metrics = calculateWaitMetrics(partySize, seating, issuedCount);
    const ticketNumber = 14 + issuedCount;
    const generated: QueueTicket = {
      code: `#CR-${ticketNumber}`,
      dinerName: cleanedName,
      partySize,
      seating,
      phone: phone.trim(),
      estimatedWait: metrics.estimatedWait,
      partiesAhead: metrics.partiesAhead,
      mesaTotal: tableSummary.totalUnits > 0 ? tableSummary.total : null,
      mesaPerPerson:
        tableSummary.totalUnits > 0 ? tableSummary.perPerson : null,
    };

    setTicket(generated);
    setSimulatedAhead(metrics.partiesAhead);
    setTicketStatus("waiting");
    setIssuedCount((prev) => prev + 1);
  }

  function handleAdvanceQueue() {
    if (!ticket) return;
    if (simulatedAhead > 2) {
      setSimulatedAhead((prev) => prev - 1);
      setTicketStatus("waiting");
    } else if (simulatedAhead === 2 || simulatedAhead === 1) {
      setSimulatedAhead(0);
      setTicketStatus("soon");
    } else {
      setTicketStatus("ready");
    }
  }

  function handleResetTicket() {
    setTicket(null);
    setTicketStatus("waiting");
    setFormError("");
  }

  function closeMobileMenu() {
    setMobileMenuOpen(false);
  }

  return (
    <div
      style={FONT_BODY}
      className="min-h-screen w-full overflow-x-clip bg-[#FAF6EE] text-[#1B4965] selection:bg-[#E09F3E] selection:text-[#123247]"
    >
      {/* 1. HEADER — Bold Coastal Poster Bar */}
      <header className="sticky top-0 z-40 w-full border-b-2 border-[#1B4965] bg-[#FAF6EE]">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-3 sm:px-6 lg:px-8">
          <a
            href="#inicio"
            onClick={closeMobileMenu}
            className="flex min-w-0 shrink flex-col leading-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B23A2E]"
          >
            <span
              style={FONT_DISPLAY}
              className="truncate text-[15px] uppercase tracking-[-0.02em] text-[#1B4965] sm:text-xl"
            >
              LA CANTA RANA
            </span>
            <span
              style={FONT_MONO}
              className="mt-1 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#B23A2E] sm:text-[11px]"
            >
              <span
                className="inline-block h-1.5 w-1.5 rounded-full bg-[#B23A2E]"
                aria-hidden="true"
              />
              BARRANCO · +40 AÑOS
            </span>
          </a>

          <nav
            aria-label="Navegación principal"
            className="hidden items-center gap-6 lg:flex"
          >
            <a
              href="#inicio"
              className="text-xs font-bold uppercase tracking-[0.09em] text-[#1B4965] transition-colors hover:text-[#B23A2E]"
            >
              La Casa
            </a>
            <a
              href="#carta"
              className="text-xs font-bold uppercase tracking-[0.09em] text-[#1B4965] transition-colors hover:text-[#B23A2E]"
            >
              Carta Marina
            </a>
            <a
              href="#mesa"
              className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.09em] text-[#1B4965] transition-colors hover:text-[#B23A2E]"
            >
              Mesa Criolla
              {tableSummary.totalUnits > 0 && (
                <span
                  style={FONT_MONO}
                  className="border-[1.5px] border-[#1B4965] bg-[#E09F3E] px-1.5 py-0.5 text-[10px] font-bold leading-none text-[#123247]"
                >
                  {tableSummary.totalUnits}
                </span>
              )}
            </a>
            <a
              href="#espera"
              className="text-xs font-bold uppercase tracking-[0.09em] text-[#1B4965] transition-colors hover:text-[#B23A2E]"
            >
              Génova 101
            </a>
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <a
              href="#espera"
              onClick={closeMobileMenu}
              className="hidden items-center gap-1.5 border-2 border-[#1B4965] bg-[#B23A2E] px-3.5 py-2 text-[11px] font-bold uppercase tracking-[0.08em] text-[#FAF6EE] shadow-[3px_3px_0_#1B4965] transition-transform hover:-translate-x-[1px] hover:-translate-y-[1px] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none sm:inline-flex"
            >
              <Ticket className="h-3.5 w-3.5" aria-hidden="true" />
              LISTA DE ESPERA
            </a>

            <button
              type="button"
              aria-expanded={mobileMenuOpen}
              aria-controls="lcr-mobile-nav"
              aria-label={mobileMenuOpen ? "Cerrar menú" : "Abrir menú"}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="inline-flex h-10 w-10 items-center justify-center border-2 border-[#1B4965] bg-[#E09F3E] text-[#123247] shadow-[2px_2px_0_#1B4965] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none lg:hidden"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div
            id="lcr-mobile-nav"
            className="border-t-2 border-[#1B4965] bg-[#F3ECDE] px-4 py-4 lg:hidden"
          >
            <div className="flex flex-col divide-y-2 divide-[#1B4965]/20 border-2 border-[#1B4965] bg-[#FFFDF9]">
              <a
                href="#inicio"
                onClick={closeMobileMenu}
                className="flex items-center justify-between px-4 py-3 text-sm font-bold uppercase tracking-[0.06em] text-[#1B4965] hover:bg-[#F7E3B8]"
              >
                <span>La Casa</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href="#carta"
                onClick={closeMobileMenu}
                className="flex items-center justify-between px-4 py-3 text-sm font-bold uppercase tracking-[0.06em] text-[#1B4965] hover:bg-[#F7E3B8]"
              >
                <span>Carta Marina</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href="#mesa"
                onClick={closeMobileMenu}
                className="flex items-center justify-between px-4 py-3 text-sm font-bold uppercase tracking-[0.06em] text-[#1B4965] hover:bg-[#F7E3B8]"
              >
                <span className="flex items-center gap-2">
                  Arma tu mesa
                  {tableSummary.totalUnits > 0 && (
                    <span
                      style={FONT_MONO}
                      className="border-[1.5px] border-[#1B4965] bg-[#E09F3E] px-1.5 py-0.5 text-[10px] font-bold text-[#123247]"
                    >
                      {tableSummary.totalUnits} · {formatSoles(tableSummary.total)}
                    </span>
                  )}
                </span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href="#espera"
                onClick={closeMobileMenu}
                className="flex items-center justify-between bg-[#B23A2E] px-4 py-3.5 text-sm font-bold uppercase tracking-[0.08em] text-[#FAF6EE]"
              >
                <span className="inline-flex items-center gap-2">
                  <Ticket className="h-4 w-4" aria-hidden="true" />
                  LISTA DE ESPERA
                </span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
            <p
              style={FONT_MONO}
              className="mt-3 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#3D5A6C]"
            >
              <MapPin className="h-3.5 w-3.5 text-[#B23A2E]" aria-hidden="true" />
              Calle Génova 101 · Barranco · Desde 1984
            </p>
          </div>
        )}
      </header>

      {/* 2. HERO — Energetic Coastal Poster Split */}
      <section
        id="inicio"
        className="paper-texture relative border-b-2 border-[#1B4965] bg-[#FAF6EE]"
      >
        {/* Crisp Printed Address Strip */}
        <div className="border-b-2 border-[#1B4965] bg-[#1B4965] text-[#FAF6EE]">
          <div
            style={FONT_MONO}
            className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-6 gap-y-1 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.12em] sm:px-6 sm:text-[11px] lg:px-8"
          >
            <span className="inline-flex items-center gap-1.5 text-[#E09F3E]">
              <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Calle Génova 101 · Desde 1984
            </span>
            <span className="text-[#FAF6EE]/90">
              Pesca fresca del día · Barranco, Lima
            </span>
            <span className="hidden items-center gap-1.5 text-[#FAF6EE]/90 md:inline-flex">
              <Clock className="h-3.5 w-3.5 text-[#E09F3E]" aria-hidden="true" />
              Mar–Dom · 11:00 a 17:00
            </span>
          </div>
        </div>

        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-4 py-10 sm:px-6 sm:py-12 lg:grid-cols-12 lg:gap-10 lg:px-8 lg:py-16">
          {/* Left Poster Copy */}
          <div className="lg:col-span-7">
            <div className="mb-5 flex flex-wrap items-center gap-2.5">
              <span
                style={FONT_MONO}
                className="inline-flex items-center gap-2 border-2 border-[#1B4965] bg-[#E09F3E] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.1em] text-[#123247] shadow-[2px_2px_0_#1B4965]"
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Afiche de la casa · Barranco
              </span>
              <span
                style={FONT_MONO}
                className="border-2 border-[#1B4965] bg-[#FFFDF9] px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.08em] text-[#B23A2E]"
              >
                Tradición criolla &amp; fútbol
              </span>
            </div>

            <h1
              style={FONT_DISPLAY}
              className="break-words text-[2.15rem] uppercase leading-[0.95] tracking-[-0.025em] text-[#1B4965] sm:text-[3.35rem] lg:text-[4.1rem] xl:text-[4.65rem]"
            >
              Limón,{" "}
              <span className="relative isolate inline-block text-[#B23A2E]">
                ají
                <span
                  aria-hidden="true"
                  className="absolute bottom-0.5 left-0 -z-10 h-2.5 w-full bg-[#E09F3E] sm:bottom-1 sm:h-3.5"
                />
              </span>{" "}
              y sobremesa barranquina
            </h1>

            <p className="mt-5 max-w-[54ch] text-base font-medium leading-relaxed text-[#2A485B] sm:text-lg">
              Más de cuatro décadas frente a la esquina de Calle Génova sirviendo
              pescado recién desembarcado, leche de tigre al momento y fuentes
              generosas para compartir entre amigos con pisco bien helado.
            </p>

            {/* Primary Poster CTAs */}
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <a
                href="#carta"
                className="inline-flex items-center justify-center gap-2 border-2 border-[#1B4965] bg-[#1B4965] px-6 py-3.5 text-sm font-bold uppercase tracking-[0.08em] text-[#FAF6EE] shadow-[4px_4px_0_#E09F3E] transition-transform hover:-translate-x-[1px] hover:-translate-y-[1px] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
              >
                <UtensilsCrossed className="h-4 w-4" aria-hidden="true" />
                Ver Carta Marina
              </a>
              <a
                href="#mesa"
                className="inline-flex items-center justify-center gap-2 border-2 border-[#1B4965] bg-[#FAF6EE] px-6 py-3.5 text-sm font-bold uppercase tracking-[0.08em] text-[#1B4965] shadow-[4px_4px_0_#1B4965] transition-colors hover:bg-[#F7E3B8] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
              >
                <span>Armar mi mesa</span>
                {tableSummary.totalUnits > 0 ? (
                  <span
                    style={FONT_MONO}
                    className="border-[1.5px] border-[#1B4965] bg-[#E09F3E] px-1.5 py-0.5 text-[11px] font-bold text-[#123247]"
                  >
                    {formatSoles(tableSummary.total)}
                  </span>
                ) : (
                  <ArrowDown className="h-4 w-4" aria-hidden="true" />
                )}
              </a>
            </div>

            {/* Crisp Printed Facts Ledger */}
            <div className="mt-8 grid grid-cols-1 border-2 border-[#1B4965] bg-[#FFFDF9] shadow-[3px_3px_0_#1B4965] sm:grid-cols-3 sm:shadow-[4px_4px_0_#1B4965]">
              <div className="border-b-2 border-[#1B4965] p-3.5 sm:border-b-0 sm:border-r-2">
                <p
                  style={FONT_MONO}
                  className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#3D5A6C]"
                >
                  Esquina clásica
                </p>
                <p
                  style={FONT_DISPLAY}
                  className="mt-1 text-xl text-[#1B4965]"
                >
                  1984
                </p>
                <p className="text-xs font-medium text-[#3D5A6C]">
                  +40 años en Barranco
                </p>
              </div>
              <div className="border-b-2 border-[#1B4965] p-3.5 sm:border-b-0 sm:border-r-2">
                <p
                  style={FONT_MONO}
                  className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#3D5A6C]"
                >
                  Mediodía marino
                </p>
                <p
                  style={FONT_DISPLAY}
                  className="mt-1 text-xl text-[#1B4965]"
                >
                  11 – 17h
                </p>
                <p className="text-xs font-medium text-[#3D5A6C]">
                  Martes a domingo
                </p>
              </div>
              <div className="p-3.5">
                <p
                  style={FONT_MONO}
                  className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#3D5A6C]"
                >
                  Escala de ají
                </p>
                <p
                  style={FONT_DISPLAY}
                  className="mt-1 text-xl text-[#B23A2E]"
                >
                  3 niveles
                </p>
                <p className="text-xs font-medium text-[#3D5A6C]">
                  Suave · Picante · Bravo
                </p>
              </div>
            </div>
          </div>

          {/* Right Poster Photograph */}
          <div className="lg:col-span-5">
            <figure className="relative border-2 border-[#1B4965] bg-[#FFFDF9] p-3 shadow-[4px_4px_0_#1B4965] sm:p-4 sm:shadow-[6px_6px_0_#1B4965]">
              <div className="relative overflow-hidden border-2 border-[#1B4965] bg-[#E8DEC8]">
                <img
                  src="/images/projects/la-canta-rana.webp"
                  alt="Cebiche fresco recién preparado bajo el sol en La Canta Rana, Barranco"
                  className="aspect-[4/3] w-full object-cover object-center sm:aspect-[4/4.3]"
                />
                <span
                  style={FONT_MONO}
                  className="absolute left-3 top-3 border-2 border-[#1B4965] bg-[#B23A2E] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-[#FAF6EE]"
                >
                  Pesca del día
                </span>
              </div>
              <figcaption className="mt-3 flex flex-wrap items-center justify-between gap-2 border-2 border-[#1B4965] bg-[#E09F3E] px-3 py-2 text-[#123247]">
                <span
                  style={FONT_MONO}
                  className="text-[10px] font-bold uppercase tracking-[0.1em]"
                >
                  Calle Génova 101 · Barranco
                </span>
                <span
                  style={FONT_MONO}
                  className="text-[10px] font-bold uppercase tracking-[0.08em]"
                >
                  Limón &amp; Ají Limo
                </span>
              </figcaption>
            </figure>
          </div>
        </div>

        {/* Coastal Poster Registration Bar */}
        <div
          aria-hidden="true"
          className="h-3 w-full border-t-2 border-[#1B4965]"
          style={{
            backgroundImage:
              "repeating-linear-gradient(135deg, #E09F3E 0px, #E09F3E 14px, #1B4965 14px, #1B4965 28px, #FAF6EE 28px, #FAF6EE 42px, #B23A2E 42px, #B23A2E 56px)",
          }}
        />
      </section>

      {/* 3. CARTA MARINA — Interactive Category & Spice Filter */}
      <section
        id="carta"
        className="border-b-2 border-[#1B4965] bg-[#F3ECDE] py-14 sm:py-16 lg:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 border-b-2 border-[#1B4965] pb-6 md:flex-row md:items-end">
            <div>
              <p
                style={FONT_MONO}
                className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#B23A2E]"
              >
                01 · Carta Marina
              </p>
              <h2
                style={FONT_DISPLAY}
                className="mt-2 break-words text-[1.95rem] uppercase leading-[0.98] tracking-[-0.02em] text-[#1B4965] sm:text-4xl lg:text-[2.9rem]"
              >
                Elige tu plato y nivel de ají
              </h2>
            </div>
            <p className="max-w-[40ch] text-sm font-medium leading-relaxed text-[#3D5A6C]">
              Todos los precios están en soles (
              <span style={FONT_MONO} className="font-bold text-[#1B4965]">
                S/
              </span>
              ). Toca{" "}
              <strong className="font-bold text-[#1B4965]">+ Mesa</strong> para
              sumar platos directo a tu calculadora de cuenta criolla.
            </p>
          </div>

          {/* Dual Filter Control Board */}
          <div className="mt-6 border-2 border-[#1B4965] bg-[#FFFDF9] p-4 shadow-[3px_3px_0_#1B4965] sm:p-5 sm:shadow-[4px_4px_0_#1B4965]">
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
              {/* Category Filter */}
              <div className="lg:col-span-7">
                <p
                  style={FONT_MONO}
                  className="mb-2.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#3D5A6C]"
                >
                  Categoría
                </p>
                <div className="flex flex-wrap gap-2">
                  {CATEGORY_FILTERS.map((cat) => {
                    const isActive = activeCategory === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        aria-pressed={isActive}
                        onClick={() => setActiveCategory(cat)}
                        className={`border-2 border-[#1B4965] px-3 py-2 text-xs font-bold uppercase tracking-[0.06em] transition-colors ${
                          isActive
                            ? "bg-[#1B4965] text-[#FAF6EE]"
                            : "bg-[#FAF6EE] text-[#1B4965] hover:bg-[#F7E3B8]"
                        }`}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Spice-Level Filter */}
              <div className="border-t-2 border-[#1B4965]/15 pt-4 lg:col-span-5 lg:border-l-2 lg:border-t-0 lg:pl-5 lg:pt-0">
                <p
                  style={FONT_MONO}
                  className="mb-2.5 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#3D5A6C]"
                >
                  <Flame
                    className="h-3.5 w-3.5 text-[#B23A2E]"
                    aria-hidden="true"
                  />
                  Nivel de ají
                </p>
                <div className="flex flex-wrap gap-2">
                  {SPICE_FILTERS.map((spice) => {
                    const isActive = activeSpice === spice;
                    const activeStyles =
                      spice === "Bravo"
                        ? "bg-[#B23A2E] text-[#FAF6EE]"
                        : spice === "Picante"
                          ? "bg-[#E09F3E] text-[#123247]"
                          : "bg-[#1B4965] text-[#FAF6EE]";
                    const dotCount =
                      spice === "Bravo" ? 3 : spice === "Picante" ? 2 : spice === "Suave" ? 1 : 0;

                    return (
                      <button
                        key={spice}
                        type="button"
                        aria-pressed={isActive}
                        onClick={() => setActiveSpice(spice)}
                        className={`inline-flex items-center gap-1.5 border-2 border-[#1B4965] px-3 py-2 text-xs font-bold uppercase tracking-[0.06em] transition-colors ${
                          isActive
                            ? activeStyles
                            : "bg-[#FAF6EE] text-[#1B4965] hover:bg-[#F7E3B8]"
                        }`}
                      >
                        {dotCount > 0 && (
                          <span
                            className="inline-flex items-center gap-0.5"
                            aria-hidden="true"
                          >
                            {Array.from({ length: dotCount }).map((_, idx) => (
                              <span
                                key={idx}
                                className={`h-2 w-2 rounded-full border border-current ${
                                  isActive
                                    ? "bg-current"
                                    : spice === "Bravo"
                                      ? "border-[#B23A2E] bg-[#B23A2E]"
                                      : spice === "Picante"
                                        ? "border-[#1B4965] bg-[#E09F3E]"
                                        : "border-[#1B4965] bg-[#1B4965]"
                                }`}
                              />
                            ))}
                          </span>
                        )}
                        {spice}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Active Filter Status Bar */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t-2 border-[#1B4965]/15 pt-3">
              <p
                style={FONT_MONO}
                className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#3D5A6C]"
              >
                Mostrando {filteredDishes.length} de {MENU_DISHES.length} opciones
              </p>
              <div className="flex flex-wrap items-center gap-3">
                {(activeCategory !== "Todo" || activeSpice !== "Todos") && (
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-[0.08em] text-[#B23A2E] underline decoration-2 underline-offset-4 hover:text-[#1B4965]"
                  >
                    <RotateCcw className="h-3 w-3" aria-hidden="true" />
                    Limpiar filtros
                  </button>
                )}
                {tableSummary.totalUnits > 0 && (
                  <a
                    href="#mesa"
                    style={FONT_MONO}
                    className="inline-flex items-center gap-1.5 border-[1.5px] border-[#1B4965] bg-[#E09F3E] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-[#123247] hover:bg-[#1B4965] hover:text-[#FAF6EE]"
                  >
                    Tu mesa: {tableSummary.totalUnits} ·{" "}
                    {formatSoles(tableSummary.total)} ↓
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Dishes Grid */}
          {filteredDishes.length === 0 ? (
            <div className="mt-6 border-2 border-[#1B4965] bg-[#FFFDF9] p-8 text-center shadow-[4px_4px_0_#1B4965]">
              <GlassWater
                className="mx-auto h-9 w-9 text-[#1B4965]"
                aria-hidden="true"
              />
              <h3
                style={FONT_DISPLAY}
                className="mt-3 text-xl uppercase text-[#1B4965]"
              >
                Sin coincidencias en esa combinación
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm font-medium text-[#3D5A6C]">
                No tenemos opciones de nivel{" "}
                <strong className="text-[#1B4965]">{activeSpice}</strong> en{" "}
                <strong className="text-[#1B4965]">{activeCategory}</strong>.{" "}
                {activeCategory === "Para brindar"
                  ? "Para brindar servimos bebidas heladas sin picante."
                  : "Prueba cambiando el nivel de ají o la categoría para ver toda la carta."}
              </p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="mt-5 inline-flex items-center gap-2 border-2 border-[#1B4965] bg-[#E09F3E] px-5 py-2.5 text-xs font-bold uppercase tracking-[0.08em] text-[#123247] shadow-[3px_3px_0_#1B4965]"
              >
                Ver toda la carta
              </button>
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2 xl:grid-cols-3">
              {filteredDishes.map((dish) => {
                const qty = qtyByDishId.get(dish.id) ?? 0;

                return (
                  <article
                    key={dish.id}
                    className={`flex flex-col border-2 border-[#1B4965] bg-[#FFFDF9] transition-all ${
                      qty > 0
                        ? "shadow-[4px_4px_0_#E09F3E]"
                        : "hover:-translate-x-[1px] hover:-translate-y-[1px] hover:shadow-[4px_4px_0_#1B4965]"
                    }`}
                  >
                    {/* Card Top Tag Line */}
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#1B4965]/15 bg-[#FAF6EE] px-4 py-2.5">
                      <span
                        style={FONT_MONO}
                        className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#3D5A6C]"
                      >
                        {dish.category}
                      </span>
                      <SpiceDots dots={dish.spiceDots} label={dish.spiceLabel} />
                    </div>

                    {/* Card Body */}
                    <div className="flex flex-1 flex-col p-4 sm:p-5">
                      <div className="flex items-start justify-between gap-3">
                        <h3
                          style={FONT_DISPLAY}
                          className="text-lg leading-tight text-[#1B4965] sm:text-[1.22rem]"
                        >
                          {dish.name}
                        </h3>
                        <span
                          style={FONT_MONO}
                          className="shrink-0 text-lg font-bold tabular-nums text-[#1B4965]"
                        >
                          S/ {dish.price}
                        </span>
                      </div>

                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {dish.signature && (
                          <span
                            style={FONT_MONO}
                            className="border border-[#1B4965] bg-[#B23A2E] px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.06em] text-[#FAF6EE]"
                          >
                            Clásico
                          </span>
                        )}
                        {dish.shareable && (
                          <span
                            style={FONT_MONO}
                            className="border border-[#1B4965] bg-[#F7E3B8] px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.06em] text-[#123247]"
                          >
                            Para compartir
                          </span>
                        )}
                        <span
                          style={FONT_MONO}
                          className="border border-[#1B4965]/30 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.05em] text-[#3D5A6C]"
                        >
                          {dish.portionNote}
                        </span>
                      </div>

                      <p className="mt-3 flex-1 text-sm leading-relaxed text-[#2A485B]">
                        {dish.description}
                      </p>

                      {/* Card Footer Action */}
                      <div className="mt-5 flex items-center justify-between gap-3 border-t-2 border-[#1B4965]/15 pt-3.5">
                        {qty === 0 ? (
                          <>
                            <span
                              style={FONT_MONO}
                              className="text-[10px] font-bold uppercase tracking-[0.08em] text-[#3D5A6C]"
                            >
                              Listo al momento
                            </span>
                            <button
                              type="button"
                              onClick={() => addDish(dish.id)}
                              className="inline-flex items-center gap-1.5 border-2 border-[#1B4965] bg-[#E09F3E] px-3.5 py-2 text-xs font-bold uppercase tracking-[0.06em] text-[#123247] shadow-[2px_2px_0_#1B4965] transition-transform hover:-translate-x-[1px] hover:-translate-y-[1px] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none"
                            >
                              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                              Mesa
                            </button>
                          </>
                        ) : (
                          <>
                            <span
                              style={FONT_MONO}
                              className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.06em] text-[#1B4965]"
                            >
                              <CheckIcon />
                              En tu mesa ({qty})
                            </span>
                            <div className="inline-flex items-center border-2 border-[#1B4965] bg-[#FAF6EE]">
                              <button
                                type="button"
                                aria-label={`Quitar una unidad de ${dish.name}`}
                                onClick={() => decrementDish(dish.id)}
                                className="flex h-8 w-8 items-center justify-center border-r-2 border-[#1B4965] text-[#1B4965] hover:bg-[#F7E3B8]"
                              >
                                <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                              <span
                                style={FONT_MONO}
                                className="w-8 text-center text-xs font-bold tabular-nums text-[#1B4965]"
                              >
                                {qty}
                              </span>
                              <button
                                type="button"
                                aria-label={`Sumar una unidad más de ${dish.name}`}
                                onClick={() => addDish(dish.id)}
                                className="flex h-8 w-8 items-center justify-center border-l-2 border-[#1B4965] bg-[#E09F3E] text-[#123247] hover:bg-[#1B4965] hover:text-[#FAF6EE]"
                              >
                                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* 4. ARMA TU MESA CRIOLLA — Interactive Table Estimator */}
      <section
        id="mesa"
        className="paper-texture border-b-2 border-[#1B4965] bg-[#FAF6EE] py-14 sm:py-16 lg:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 border-b-2 border-[#1B4965] pb-6 md:flex-row md:items-end">
            <div>
              <p
                style={FONT_MONO}
                className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#B23A2E]"
              >
                02 · Calculadora de Sobremesa
              </p>
              <h2
                style={FONT_DISPLAY}
                className="mt-2 break-words text-[1.95rem] uppercase leading-[0.98] tracking-[-0.02em] text-[#1B4965] sm:text-4xl lg:text-[2.9rem]"
              >
                Arma tu mesa criolla
              </h2>
            </div>
            <p className="max-w-[42ch] text-sm font-medium leading-relaxed text-[#3D5A6C]">
              Calcula al toque cuánto sale la cuenta completa y cuánto toca por
              cabeza antes de llegar a Barranco.
            </p>
          </div>

          <div className="mt-7 grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
            {/* Left: Selected Dishes Ledger */}
            <div className="border-2 border-[#1B4965] bg-[#FFFDF9] shadow-[3px_3px_0_#1B4965] sm:shadow-[6px_6px_0_#1B4965] lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#1B4965] bg-[#1B4965] px-4 py-3 text-[#FAF6EE] sm:px-5">
                <div className="flex items-center gap-2">
                  <UtensilsCrossed
                    className="h-4 w-4 text-[#E09F3E]"
                    aria-hidden="true"
                  />
                  <span
                    style={FONT_MONO}
                    className="text-xs font-bold uppercase tracking-[0.1em]"
                  >
                    Comanda de mesa · {tableSummary.totalUnits}{" "}
                    {tableSummary.totalUnits === 1 ? "ítem" : "ítems"}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={loadClassicPreset}
                    style={FONT_MONO}
                    className="text-[10px] font-bold uppercase tracking-[0.08em] text-[#E09F3E] underline decoration-2 underline-offset-4 hover:text-[#FAF6EE]"
                  >
                    Mesa clásica (4)
                  </button>
                  {tableItems.length > 0 && (
                    <button
                      type="button"
                      onClick={clearTable}
                      style={FONT_MONO}
                      className="text-[10px] font-bold uppercase tracking-[0.08em] text-[#FAF6EE]/80 hover:text-[#FAF6EE]"
                    >
                      Vaciar
                    </button>
                  )}
                </div>
              </div>

              {tableItems.length === 0 ? (
                <div className="p-8 text-center">
                  <p
                    style={FONT_DISPLAY}
                    className="text-lg uppercase text-[#1B4965]"
                  >
                    Tu mesa todavía está vacía
                  </p>
                  <p className="mx-auto mt-2 max-w-sm text-sm text-[#3D5A6C]">
                    Agrega platos desde la Carta Marina o carga la combinación
                    favorita para cuatro amigos.
                  </p>
                  <div className="mt-5 flex flex-wrap justify-center gap-3">
                    <button
                      type="button"
                      onClick={loadClassicPreset}
                      className="border-2 border-[#1B4965] bg-[#E09F3E] px-4 py-2.5 text-xs font-bold uppercase tracking-[0.07em] text-[#123247] shadow-[2px_2px_0_#1B4965]"
                    >
                      Cargar mesa clásica
                    </button>
                    <a
                      href="#carta"
                      className="border-2 border-[#1B4965] bg-[#FAF6EE] px-4 py-2.5 text-xs font-bold uppercase tracking-[0.07em] text-[#1B4965]"
                    >
                      Explorar carta
                    </a>
                  </div>
                </div>
              ) : (
                <ul className="divide-y-2 divide-[#1B4965]/15">
                  {tableItems.map((item) => {
                    const dish = dishMap.get(item.dishId);
                    if (!dish) return null;
                    const lineTotal = dish.price * item.qty;

                    return (
                      <li
                        key={item.dishId}
                        className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <p
                              style={FONT_DISPLAY}
                              className="text-base leading-tight text-[#1B4965]"
                            >
                              {dish.name}
                            </p>
                            <SpiceDots
                              dots={dish.spiceDots}
                              label={dish.spiceLabel}
                            />
                          </div>
                          <p
                            style={FONT_MONO}
                            className="mt-1 text-[11px] font-semibold text-[#3D5A6C]"
                          >
                            {dish.category} · {formatSoles(dish.price)} c/u
                          </p>
                        </div>

                        <div className="flex items-center justify-between gap-3 sm:justify-end">
                          <div className="inline-flex items-center border-2 border-[#1B4965] bg-[#FAF6EE]">
                            <button
                              type="button"
                              aria-label={`Disminuir cantidad de ${dish.name}`}
                              onClick={() => decrementDish(dish.id)}
                              className="flex h-8 w-8 items-center justify-center border-r-2 border-[#1B4965] text-[#1B4965] hover:bg-[#F7E3B8]"
                            >
                              <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                            <span
                              style={FONT_MONO}
                              className="w-8 text-center text-xs font-bold tabular-nums text-[#1B4965]"
                            >
                              {item.qty}
                            </span>
                            <button
                              type="button"
                              aria-label={`Aumentar cantidad de ${dish.name}`}
                              onClick={() => addDish(dish.id)}
                              className="flex h-8 w-8 items-center justify-center border-l-2 border-[#1B4965] bg-[#E09F3E] text-[#123247] hover:bg-[#1B4965] hover:text-[#FAF6EE]"
                            >
                              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>

                          <span
                            style={FONT_MONO}
                            className="min-w-[66px] text-right text-sm font-bold tabular-nums text-[#1B4965]"
                          >
                            {formatSoles(lineTotal)}
                          </span>

                          <button
                            type="button"
                            aria-label={`Eliminar ${dish.name} de la mesa`}
                            onClick={() => removeDish(dish.id)}
                            className="flex h-8 w-8 items-center justify-center border-2 border-transparent text-[#3D5A6C] hover:border-[#B23A2E] hover:bg-[#B23A2E] hover:text-[#FAF6EE]"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}

              {/* Quick-Add Classics Strip */}
              <div className="border-t-2 border-[#1B4965] bg-[#F3ECDE] px-4 py-3.5 sm:px-5">
                <p
                  style={FONT_MONO}
                  className="mb-2 text-[10px] font-bold uppercase tracking-[0.12em] text-[#3D5A6C]"
                >
                  Sumar rápido al centro
                </p>
                <div className="flex flex-wrap gap-2">
                  {[
                    { id: "jalea-mixta", label: "Jalea Mixta (S/ 62)" },
                    { id: "leche-de-tigre", label: "Leche de Tigre (S/ 32)" },
                    { id: "cerveza-artesanal", label: "Cerveza (S/ 22)" },
                  ].map((quick) => (
                    <button
                      key={quick.id}
                      type="button"
                      onClick={() => addDish(quick.id)}
                      className="inline-flex items-center gap-1 border-2 border-[#1B4965] bg-[#FFFDF9] px-2.5 py-1.5 text-[11px] font-bold text-[#1B4965] transition-colors hover:bg-[#E09F3E] hover:text-[#123247]"
                    >
                      <Plus className="h-3 w-3" aria-hidden="true" />
                      {quick.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: Diner Stepper & Total Ticket */}
            <aside className="border-2 border-[#1B4965] bg-[#1B4965] p-5 text-[#FAF6EE] shadow-[3px_3px_0_#E09F3E] sm:p-6 sm:shadow-[6px_6px_0_#E09F3E] lg:col-span-5">
              <div className="flex items-center justify-between gap-2">
                <p
                  style={FONT_MONO}
                  className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#E09F3E]"
                >
                  Cuenta estimada
                </p>
                <span
                  style={FONT_MONO}
                  className="border border-[#FAF6EE]/35 px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.08em]"
                >
                  Soles · IGV incl.
                </span>
              </div>

              {/* Diner Count Stepper (1 to 12) */}
              <div className="mt-4 border-2 border-[#FAF6EE]/30 bg-[#123247] p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.08em] text-[#FAF6EE]">
                    <Users
                      className="h-4 w-4 text-[#E09F3E]"
                      aria-hidden="true"
                    />
                    ¿Cuántos se sientan?
                  </span>
                  <span
                    style={FONT_MONO}
                    className="text-[10px] font-bold uppercase text-[#FAF6EE]/70"
                  >
                    1 a 12 pers.
                  </span>
                </div>

                <div className="mt-3 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    aria-label="Restar una persona"
                    disabled={diners <= 1}
                    onClick={() => setDiners((prev) => Math.max(1, prev - 1))}
                    className="flex h-11 w-11 items-center justify-center border-2 border-[#FAF6EE] bg-[#1B4965] text-[#FAF6EE] transition-colors hover:bg-[#E09F3E] hover:text-[#123247] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Minus className="h-5 w-5" aria-hidden="true" />
                  </button>

                  <div className="text-center">
                    <span
                      style={FONT_DISPLAY}
                      className="block text-4xl leading-none tabular-nums text-[#FAF6EE]"
                    >
                      {diners}
                    </span>
                    <span
                      style={FONT_MONO}
                      className="mt-1 block text-[10px] font-bold uppercase tracking-[0.12em] text-[#E09F3E]"
                    >
                      {diners === 1 ? "Persona" : "Personas"}
                    </span>
                  </div>

                  <button
                    type="button"
                    aria-label="Sumar una persona"
                    disabled={diners >= 12}
                    onClick={() => setDiners((prev) => Math.min(12, prev + 1))}
                    className="flex h-11 w-11 items-center justify-center border-2 border-[#123247] bg-[#E09F3E] text-[#123247] transition-colors hover:bg-[#FAF6EE] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Plus className="h-5 w-5" aria-hidden="true" />
                  </button>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {QUICK_DINER_COUNTS.map((count) => (
                    <button
                      key={count}
                      type="button"
                      onClick={() => setDiners(count)}
                      style={FONT_MONO}
                      className={`border px-2 py-1 text-[10px] font-bold uppercase tabular-nums transition-colors ${
                        diners === count
                          ? "border-[#E09F3E] bg-[#E09F3E] text-[#123247]"
                          : "border-[#FAF6EE]/30 text-[#FAF6EE] hover:border-[#E09F3E]"
                      }`}
                    >
                      {count} p
                    </button>
                  ))}
                </div>
              </div>

              {/* Totals Breakdown */}
              <div className="mt-5 space-y-2 border-b-2 border-dashed border-[#FAF6EE]/30 pb-4 text-xs">
                <div className="flex items-center justify-between text-[#FAF6EE]/85">
                  <span>Fríos (Cebiches &amp; Tiraditos)</span>
                  <span style={FONT_MONO} className="font-bold tabular-nums">
                    {formatSoles(tableSummary.coldSubtotal)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[#FAF6EE]/85">
                  <span>Calientes al centro</span>
                  <span style={FONT_MONO} className="font-bold tabular-nums">
                    {formatSoles(tableSummary.hotSubtotal)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[#FAF6EE]/85">
                  <span>Para brindar</span>
                  <span style={FONT_MONO} className="font-bold tabular-nums">
                    {formatSoles(tableSummary.drinksSubtotal)}
                  </span>
                </div>
              </div>

              <div className="mt-4 flex items-baseline justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-[0.09em] text-[#FAF6EE]/90">
                  Total de mesa
                </span>
                <span
                  style={FONT_DISPLAY}
                  className="text-3xl tabular-nums text-[#FAF6EE] sm:text-4xl"
                >
                  {formatSoles(tableSummary.total)}
                </span>
              </div>

              {/* Highlighted Per-Person Ticket */}
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-2 border-[#123247] bg-[#E09F3E] px-4 py-3 text-[#123247]">
                <span className="text-xs font-bold uppercase tracking-[0.07em]">
                  Aproximado por persona
                </span>
                <span
                  style={FONT_DISPLAY}
                  className="text-2xl tabular-nums text-[#123247]"
                >
                  {formatSoles(tableSummary.perPerson)}
                </span>
              </div>

              {/* Friendly Pairing Tip */}
              <div className="mt-5 border-2 border-[#FAF6EE] bg-[#FAF6EE] p-4 text-[#1B4965]">
                <span
                  style={FONT_MONO}
                  className="inline-block bg-[#B23A2E] px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.1em] text-[#FAF6EE]"
                >
                  Consejo de barra
                </span>
                <p
                  style={FONT_DISPLAY}
                  className="mt-2 text-sm leading-snug text-[#1B4965]"
                >
                  {pairingTip.headline}
                </p>
                <p className="mt-1 text-xs font-medium leading-relaxed text-[#3D5A6C]">
                  {pairingTip.detail}
                </p>
                {pairingTip.suggestedDishId && pairingTip.ctaLabel && (
                  <button
                    type="button"
                    onClick={() => addDish(pairingTip.suggestedDishId as string)}
                    className="mt-3 inline-flex items-center gap-1.5 border-2 border-[#1B4965] bg-[#F7E3B8] px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.06em] text-[#123247] hover:bg-[#E09F3E]"
                  >
                    {pairingTip.ctaLabel}
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={handleSyncToWaitlist}
                className="mt-5 inline-flex w-full items-center justify-center gap-2 border-2 border-[#FAF6EE] bg-[#B23A2E] px-4 py-3.5 text-xs font-bold uppercase tracking-[0.09em] text-[#FAF6EE] transition-colors hover:bg-[#992F24]"
              >
                <span>Guardar grupo y sacar turno</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </aside>
          </div>
        </div>
      </section>

      {/* 5. COLA VIRTUAL GÉNOVA 101 — Midday Waitlist */}
      <section
        id="espera"
        className="border-b-2 border-[#1B4965] bg-[#F5E9D0] py-14 sm:py-16 lg:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 border-b-2 border-[#1B4965] pb-6 md:flex-row md:items-end">
            <div>
              <p
                style={FONT_MONO}
                className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#B23A2E]"
              >
                03 · Cola Virtual Génova 101
              </p>
              <h2
                style={FONT_DISPLAY}
                className="mt-2 break-words text-[1.95rem] uppercase leading-[0.98] tracking-[-0.02em] text-[#1B4965] sm:text-4xl lg:text-[2.9rem]"
              >
                Asegura tu turno de mediodía
              </h2>
            </div>
            <p className="max-w-[42ch] text-sm font-medium leading-relaxed text-[#2A485B]">
              Sin reservas rígidas: anota tu grupo antes de cruzar el Puente de
              los Suspiros y te llamamos apenas se libere tu zona.
            </p>
          </div>

          <div className="mt-7 grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
            {/* Left: Live Zone Board */}
            <div className="border-2 border-[#1B4965] bg-[#1B4965] p-5 text-[#FAF6EE] shadow-[3px_3px_0_#B23A2E] sm:p-6 sm:shadow-[6px_6px_0_#B23A2E] lg:col-span-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#FAF6EE]/25 pb-3.5">
                <span
                  style={FONT_MONO}
                  className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#E09F3E]"
                >
                  Pizarra de sala · Génova 101
                </span>
                <span
                  style={FONT_MONO}
                  className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.08em] text-[#FAF6EE]/85"
                >
                  <span
                    className="h-2 w-2 rounded-full bg-[#E09F3E]"
                    aria-hidden="true"
                  />
                  Corte 13:15 h
                </span>
              </div>

              <div className="mt-4 space-y-3">
                {SEATING_OPTIONS.map((zone) => {
                  const zoneMetrics = calculateWaitMetrics(
                    partySize,
                    zone.id,
                    issuedCount
                  );
                  const isSelected = seating === zone.id;

                  return (
                    <button
                      key={zone.id}
                      type="button"
                      onClick={() => setSeating(zone.id)}
                      className={`w-full border-2 p-3.5 text-left transition-colors ${
                        isSelected
                          ? "border-[#E09F3E] bg-[#123247]"
                          : "border-[#FAF6EE]/25 bg-transparent hover:border-[#FAF6EE]/60"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          style={FONT_DISPLAY}
                          className="text-base uppercase text-[#FAF6EE]"
                        >
                          {zone.id}
                        </span>
                        <span
                          style={FONT_MONO}
                          className="bg-[#E09F3E] px-2 py-0.5 text-[11px] font-bold tabular-nums text-[#123247]"
                        >
                          ~{zoneMetrics.estimatedWait} min
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-snug text-[#FAF6EE]/80">
                        {zone.vibe}
                      </p>
                      <p
                        style={FONT_MONO}
                        className="mt-2 text-[10px] font-bold uppercase tracking-[0.08em] text-[#E09F3E]"
                      >
                        {zoneMetrics.partiesAhead}{" "}
                        {zoneMetrics.partiesAhead === 1 ? "turno" : "turnos"}{" "}
                        delante ·{" "}
                        {zone.capacityNote}
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="mt-5 border-t-2 border-dashed border-[#FAF6EE]/25 pt-4 text-xs leading-relaxed text-[#FAF6EE]/85">
                Guardamos tu turno por <strong className="text-[#E09F3E]">10 minutos</strong>{" "}
                después del llamado en puerta. Para grupos de{" "}
                <strong className="text-[#FAF6EE]">8+ personas</strong>,
                armamos mesa corrida en Salón principal o Terraza.
              </div>
            </div>

            {/* Right: Interactive Form or Generated Queue Ticket */}
            <div className="border-2 border-[#1B4965] bg-[#FFFDF9] shadow-[3px_3px_0_#1B4965] sm:shadow-[6px_6px_0_#1B4965] lg:col-span-7">
              {ticket ? (
                <div className="p-5 sm:p-7">
                  <div className="border-2 border-[#1B4965] bg-[#FAF6EE]">
                    {/* Ticket Header Banner */}
                    <div
                      className={`flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#1B4965] px-4 py-3 text-[#FAF6EE] sm:px-5 ${
                        ticketStatus === "ready"
                          ? "bg-[#1B4965]"
                          : "bg-[#B23A2E]"
                      }`}
                    >
                      <span
                        style={FONT_MONO}
                        className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.1em]"
                      >
                        <Ticket className="h-4 w-4" aria-hidden="true" />
                        {ticketStatus === "ready"
                          ? "¡Mesa lista en Génova 101!"
                          : ticketStatus === "soon"
                            ? "Siguiente en ingresar"
                            : "Turno confirmado"}
                      </span>
                      <span
                        style={FONT_MONO}
                        className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#F7E3B8]"
                      >
                        La Canta Rana · Barranco
                      </span>
                    </div>

                    {/* Ticket Code & Wait */}
                    <div className="grid grid-cols-1 gap-4 border-b-2 border-dashed border-[#1B4965] p-5 sm:grid-cols-12 sm:items-center">
                      <div className="sm:col-span-7">
                        <p
                          style={FONT_MONO}
                          className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#3D5A6C]"
                        >
                          Código de cola virtual
                        </p>
                        <p
                          style={FONT_DISPLAY}
                          className="mt-1 text-5xl tracking-[-0.03em] text-[#1B4965] sm:text-6xl"
                        >
                          {ticket.code}
                        </p>
                        <p className="mt-2 text-sm font-bold text-[#1B4965]">
                          A nombre de: {ticket.dinerName}
                        </p>
                      </div>

                      <div className="border-2 border-[#1B4965] bg-[#E09F3E] p-4 text-[#123247] sm:col-span-5 sm:text-right">
                        <p
                          style={FONT_MONO}
                          className="text-[10px] font-bold uppercase tracking-[0.12em]"
                        >
                          {ticketStatus === "ready"
                            ? "Estado"
                            : "Espera estimada"}
                        </p>
                        <p
                          style={FONT_DISPLAY}
                          className="mt-1 text-3xl leading-none tabular-nums"
                        >
                          {ticketStatus === "ready"
                            ? "PASAR"
                            : ticketStatus === "soon"
                              ? "~4 min"
                              : `~${Math.max(5, simulatedAhead * 5)} min`}
                        </p>
                        <p
                          style={FONT_MONO}
                          className="mt-1.5 text-[10px] font-bold uppercase tracking-[0.08em]"
                        >
                          {ticketStatus === "ready"
                            ? "Acércate a recepción"
                            : ticketStatus === "soon"
                              ? "Mantente cerca de la esquina"
                              : `${simulatedAhead} ${
                                  simulatedAhead === 1 ? "turno" : "turnos"
                                } delante`}
                        </p>
                      </div>
                    </div>

                    {/* Ticket Details */}
                    <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-3">
                      <div>
                        <p
                          style={FONT_MONO}
                          className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#3D5A6C]"
                        >
                          Grupo
                        </p>
                        <p className="mt-1 text-sm font-bold text-[#1B4965]">
                          {ticket.partySize} personas
                        </p>
                      </div>
                      <div>
                        <p
                          style={FONT_MONO}
                          className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#3D5A6C]"
                        >
                          Zona elegida
                        </p>
                        <p className="mt-1 text-sm font-bold text-[#1B4965]">
                          {ticket.seating}
                        </p>
                      </div>
                      <div>
                        <p
                          style={FONT_MONO}
                          className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#3D5A6C]"
                        >
                          Teléfono aviso
                        </p>
                        <p
                          style={FONT_MONO}
                          className="mt-1 text-sm font-bold text-[#1B4965]"
                        >
                          {ticket.phone}
                        </p>
                      </div>
                    </div>

                    {ticket.mesaTotal !== null && ticket.mesaPerPerson !== null && (
                      <div className="mx-5 mb-5 flex flex-wrap items-center justify-between gap-2 border-2 border-[#1B4965] bg-[#FFFDF9] px-4 py-2.5 text-xs">
                        <span className="font-bold text-[#1B4965]">
                          Mesa criolla prearmada adjunta
                        </span>
                        <span
                          style={FONT_MONO}
                          className="font-bold tabular-nums text-[#B23A2E]"
                        >
                          {formatSoles(ticket.mesaTotal)} total ·{" "}
                          {formatSoles(ticket.mesaPerPerson)} / pers.
                        </span>
                      </div>
                    )}
                  </div>

                  <p className="mt-3 text-xs font-medium text-[#3D5A6C]">
                    * Demostración interactiva de portafolio: este ticket se
                    calcula en tu navegador de forma determinista y no envía
                    datos reales.
                  </p>

                  <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                    {ticketStatus !== "ready" && (
                      <button
                        type="button"
                        onClick={handleAdvanceQueue}
                        className="inline-flex flex-1 items-center justify-center gap-2 border-2 border-[#1B4965] bg-[#E09F3E] px-4 py-3 text-xs font-bold uppercase tracking-[0.08em] text-[#123247] shadow-[3px_3px_0_#1B4965] hover:bg-[#1B4965] hover:text-[#FAF6EE]"
                      >
                        Simular avance de cola
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={handleResetTicket}
                      className="inline-flex items-center justify-center gap-2 border-2 border-[#1B4965] bg-[#FAF6EE] px-4 py-3 text-xs font-bold uppercase tracking-[0.08em] text-[#1B4965] hover:bg-[#F3ECDE]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      Sacar otro turno
                    </button>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleWaitlistSubmit}
                  noValidate
                  className="p-5 sm:p-7"
                >
                  <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#1B4965]/15 pb-3">
                    <h3
                      style={FONT_DISPLAY}
                      className="text-lg uppercase text-[#1B4965]"
                    >
                      Inscribirme en la lista
                    </h3>
                    <span
                      style={FONT_MONO}
                      className="bg-[#1B4965] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-[#E09F3E]"
                    >
                      Próximo ticket: #CR-{14 + issuedCount}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    {/* Diner Name */}
                    <div>
                      <label
                        htmlFor={nameInputId}
                        style={FONT_MONO}
                        className="mb-2 block text-[11px] font-bold uppercase tracking-[0.1em] text-[#1B4965]"
                      >
                        Nombre y apellido
                      </label>
                      <input
                        id={nameInputId}
                        type="text"
                        required
                        value={dinerName}
                        onChange={(event) => {
                          setDinerName(event.target.value);
                          if (formError) setFormError("");
                        }}
                        placeholder="Ej. Mateo Quispe"
                        className="w-full border-2 border-[#1B4965] bg-[#FAF6EE] px-3.5 py-2.5 text-sm font-medium text-[#1B4965] placeholder:text-[#3D5A6C]/60 focus:bg-[#FFFDF9] focus:outline-none focus:ring-2 focus:ring-[#E09F3E]"
                      />
                    </div>

                    {/* Phone */}
                    <div>
                      <label
                        htmlFor={phoneInputId}
                        style={FONT_MONO}
                        className="mb-2 block text-[11px] font-bold uppercase tracking-[0.1em] text-[#1B4965]"
                      >
                        Celular / WhatsApp
                      </label>
                      <input
                        id={phoneInputId}
                        type="tel"
                        required
                        value={phone}
                        onChange={(event) => {
                          setPhone(event.target.value);
                          if (formError) setFormError("");
                        }}
                        placeholder="Ej. 987 654 321"
                        className="w-full border-2 border-[#1B4965] bg-[#FAF6EE] px-3.5 py-2.5 text-sm font-medium text-[#1B4965] placeholder:text-[#3D5A6C]/60 focus:bg-[#FFFDF9] focus:outline-none focus:ring-2 focus:ring-[#E09F3E]"
                      />
                    </div>
                  </div>

                  {/* Party Size */}
                  <div className="mt-5">
                    <span
                      style={FONT_MONO}
                      className="mb-2 block text-[11px] font-bold uppercase tracking-[0.1em] text-[#1B4965]"
                    >
                      Tamaño del grupo
                    </span>
                    <div className="grid grid-cols-4 gap-2">
                      {PARTY_OPTIONS.map((opt) => {
                        const isActive = partySize === opt;
                        return (
                          <button
                            key={opt}
                            type="button"
                            aria-pressed={isActive}
                            onClick={() => setPartySize(opt)}
                            style={FONT_DISPLAY}
                            className={`border-2 border-[#1B4965] py-2.5 text-base transition-colors sm:text-lg ${
                              isActive
                                ? "bg-[#1B4965] text-[#FAF6EE] shadow-[2px_2px_0_#E09F3E]"
                                : "bg-[#FAF6EE] text-[#1B4965] hover:bg-[#F7E3B8]"
                            }`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Seating Preference */}
                  <div className="mt-5">
                    <span
                      style={FONT_MONO}
                      className="mb-2 block text-[11px] font-bold uppercase tracking-[0.1em] text-[#1B4965]"
                    >
                      Preferencia de mesa
                    </span>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                      {SEATING_OPTIONS.map((opt) => {
                        const isActive = seating === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            aria-pressed={isActive}
                            onClick={() => setSeating(opt.id)}
                            className={`border-2 border-[#1B4965] px-3 py-2.5 text-left transition-colors ${
                              isActive
                                ? "bg-[#E09F3E] text-[#123247] shadow-[2px_2px_0_#1B4965]"
                                : "bg-[#FAF6EE] text-[#1B4965] hover:bg-[#F7E3B8]"
                            }`}
                          >
                            <span className="block text-xs font-bold uppercase tracking-[0.04em]">
                              {opt.id}
                            </span>
                            <span
                              style={FONT_MONO}
                              className="mt-0.5 block text-[10px] font-bold opacity-80"
                            >
                              Base ~{opt.baseWait} min
                            </span>
                          </button>
                        );
                      })}
                    </div>
                    {seating === "Barra" &&
                      (partySize === "6" || partySize === "8+") && (
                        <p className="mt-2 border-l-4 border-[#B23A2E] bg-[#F3ECDE] px-3 py-2 text-xs font-medium text-[#1B4965]">
                          Para {partySize} personas en Barra juntamos dos tramos
                          contiguos o te sugerimos pasar a Salón principal.
                        </p>
                      )}
                  </div>

                  {/* Live Estimate Summary */}
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-2 border-[#1B4965] bg-[#F3ECDE] px-4 py-3">
                    <div>
                      <p
                        style={FONT_MONO}
                        className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#3D5A6C]"
                      >
                        Estimado actual · {partySize} pers. · {seating}
                      </p>
                      <p className="text-xs font-semibold text-[#1B4965]">
                        {previewWait.partiesAhead}{" "}
                        {previewWait.partiesAhead === 1 ? "turno" : "turnos"}{" "}
                        delante en este momento
                      </p>
                    </div>
                    <span
                      style={FONT_DISPLAY}
                      className="text-2xl tabular-nums text-[#B23A2E]"
                    >
                      ~{previewWait.estimatedWait} min
                    </span>
                  </div>

                  {formError && (
                    <p
                      role="alert"
                      className="mt-4 border-2 border-[#B23A2E] bg-[#B23A2E]/10 px-3.5 py-2.5 text-xs font-bold text-[#B23A2E]"
                    >
                      {formError}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="mt-5 inline-flex w-full items-center justify-center gap-2 border-2 border-[#1B4965] bg-[#B23A2E] px-5 py-4 text-sm font-bold uppercase tracking-[0.09em] text-[#FAF6EE] shadow-[4px_4px_0_#1B4965] transition-transform hover:-translate-x-[1px] hover:-translate-y-[1px] hover:bg-[#992F24] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
                  >
                    <Ticket className="h-4 w-4" aria-hidden="true" />
                    Sacar turno en cola virtual
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 6. FOOTER — Warm Coastal Poster Closure */}
      <footer className="border-t-4 border-[#E09F3E] bg-[#1B4965] pb-24 pt-14 text-[#FAF6EE]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 border-b-2 border-[#FAF6EE]/20 pb-10 md:grid-cols-12">
            <div className="md:col-span-5">
              <p
                style={FONT_DISPLAY}
                className="text-2xl uppercase tracking-[-0.02em] text-[#FAF6EE] sm:text-3xl"
              >
                LA CANTA RANA
              </p>
              <p
                style={FONT_MONO}
                className="mt-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#E09F3E]"
              >
                Barranco · +40 años de tradición marina
              </p>
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#FAF6EE]/80">
                Cebichería bohemia y punto de encuentro criollo desde 1984.
                Pesca fresca del día, ají en su punto y mesa larga para brindar
                sin apuro.
              </p>
            </div>

            <div className="md:col-span-4">
              <h3
                style={FONT_MONO}
                className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#E09F3E]"
              >
                Visítanos en Barranco
              </h3>
              <ul className="mt-4 space-y-3 text-sm text-[#FAF6EE]/90">
                <li className="flex items-start gap-2.5">
                  <MapPin
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#E09F3E]"
                    aria-hidden="true"
                  />
                  <span>
                    Calle Génova 101, Barranco
                    <br />
                    Lima 15063, Perú
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Clock
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#E09F3E]"
                    aria-hidden="true"
                  />
                  <span>
                    Martes a domingo · 11:00 a 17:00 h
                    <br />
                    Lunes cerrado
                  </span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Phone
                    className="h-4 w-4 shrink-0 text-[#E09F3E]"
                    aria-hidden="true"
                  />
                  <span style={FONT_MONO} className="text-xs font-bold">
                    (01) 247-0101 · Referencial
                  </span>
                </li>
              </ul>
            </div>

            <div className="md:col-span-3">
              <h3
                style={FONT_MONO}
                className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#E09F3E]"
              >
                Secciones
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm font-semibold">
                <li>
                  <a
                    href="#inicio"
                    className="text-[#FAF6EE]/85 transition-colors hover:text-[#E09F3E]"
                  >
                    Inicio &amp; Historia
                  </a>
                </li>
                <li>
                  <a
                    href="#carta"
                    className="text-[#FAF6EE]/85 transition-colors hover:text-[#E09F3E]"
                  >
                    Carta Marina
                  </a>
                </li>
                <li>
                  <a
                    href="#mesa"
                    className="text-[#FAF6EE]/85 transition-colors hover:text-[#E09F3E]"
                  >
                    Arma tu mesa criolla
                  </a>
                </li>
                <li>
                  <a
                    href="#espera"
                    className="text-[#FAF6EE]/85 transition-colors hover:text-[#E09F3E]"
                  >
                    Cola Virtual Génova 101
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-2 text-xs text-[#FAF6EE]/70 sm:flex-row sm:items-center sm:justify-between">
            <p style={FONT_MONO} className="text-[11px]">
              © La Canta Rana · Calle Génova 101, Barranco
            </p>
            <p className="font-medium text-[#FAF6EE]/75">
              Concepto de rediseño funcional — Caso de estudio de portafolio
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

function CheckIcon() {
  return (
    <span
      className="inline-flex h-4 w-4 items-center justify-center border-[1.5px] border-[#1B4965] bg-[#1B4965] text-[#FAF6EE]"
      aria-hidden="true"
    >
      <Check className="h-2.5 w-2.5" strokeWidth={3} />
    </span>
  );
}

export default LaCantaRanaSite;
