"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowUpRight, Mail, Maximize2, Minimize2 } from "lucide-react";
import type { ProspectItem } from "@/data/prospects";

interface ProposalFloatingBarProps {
  prospect: ProspectItem;
}

const CONTACT_EMAIL = "gatodurmiendo1342@gmail.com";

export function ProposalFloatingBar({ prospect }: ProposalFloatingBarProps) {
  const searchParams = useSearchParams();
  const isClean = searchParams.get("clean") === "1";
  const [collapsed, setCollapsed] = useState(false);

  if (isClean) return null;

  const mailtoHref = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
    `Propuesta web para ${prospect.name}`
  )}`;

  return (
    <aside
      aria-label={`Propuesta inicial para ${prospect.name}`}
      className="fixed bottom-4 left-4 z-[90] max-w-[calc(100vw-2rem)]"
    >
      {collapsed ? (
        <button
          type="button"
          onClick={() => setCollapsed(false)}
          className="flex items-center gap-2 border border-white/20 bg-[#111111] px-3 py-2 text-[11px] font-medium tracking-[0.12em] uppercase text-[#F7F6F2] transition hover:bg-black"
          title="Mostrar opciones de propuesta"
        >
          <Maximize2 className="h-3.5 w-3.5" />
          <span>Propuesta</span>
        </button>
      ) : (
        <div className="flex items-center border border-white/20 bg-[#111111] text-[#F7F6F2] shadow-lg">
          <span className="hidden sm:inline-block border-r border-white/15 px-3 py-2.5 font-mono text-[10px] tracking-[0.12em] uppercase text-white/80 whitespace-nowrap">
            Propuesta inicial · {prospect.shortName}
          </span>

          <a
            href={mailtoHref}
            className="flex items-center gap-1.5 border-r border-white/15 px-3 py-2.5 text-[10px] sm:text-[11px] font-semibold tracking-[0.08em] uppercase text-[#F7F6F2] transition hover:bg-white hover:text-[#111111] whitespace-nowrap"
          >
            <Mail className="h-3.5 w-3.5 shrink-0" />
            <span className="sm:hidden">Versión completa</span>
            <span className="hidden sm:inline">Solicitar versión completa</span>
          </a>

          <Link
            href="/"
            className="flex items-center gap-1 border-r border-white/15 px-3 py-2.5 text-[10px] font-medium tracking-[0.1em] uppercase text-white/75 transition hover:bg-white/10 hover:text-white whitespace-nowrap"
          >
            <span>Portafolio</span>
            <ArrowUpRight className="h-3 w-3 shrink-0" />
          </Link>

          <button
            type="button"
            onClick={() => setCollapsed(true)}
            className="p-2.5 text-white/60 transition hover:bg-white/10 hover:text-white shrink-0"
            title="Minimizar barra"
            aria-label="Minimizar barra de propuesta"
          >
            <Minimize2 className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </aside>
  );
}
