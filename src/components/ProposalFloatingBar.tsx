"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  FileText,
  Mail,
  Maximize2,
  Minimize2,
  X,
} from "lucide-react";
import type { ProspectItem } from "@/data/prospects";

interface ProposalFloatingBarProps {
  prospect: ProspectItem;
  prev: ProspectItem;
  next: ProspectItem;
}

export function ProposalFloatingBar({
  prospect,
  prev,
  next,
}: ProposalFloatingBarProps) {
  const searchParams = useSearchParams();
  const isClean = searchParams.get("clean") === "1";
  const [collapsed, setCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [copied, setCopied] = useState<"email" | "draft" | null>(null);

  if (isClean) return null;

  function handleCopy(value: string, key: "email" | "draft") {
    navigator.clipboard.writeText(value).then(() => {
      setCopied(key);
      window.setTimeout(() => setCopied(null), 1800);
    });
  }

  return (
    <>
      <aside
        aria-label="Navegación de propuesta comercial"
        className="fixed bottom-4 left-4 z-[90] max-w-[calc(100vw-2rem)]"
      >
        {collapsed ? (
          <button
            type="button"
            onClick={() => setCollapsed(false)}
            className="flex items-center gap-2 border border-white/20 bg-[#111111]/95 px-3 py-2 text-[11px] font-medium tracking-[0.12em] uppercase text-[#F7F6F2] backdrop-blur-md transition hover:bg-black"
            title="Mostrar barra de propuesta"
          >
            <Maximize2 className="h-3.5 w-3.5" />
            <span>{prospect.id}/10</span>
          </button>
        ) : (
          <div className="flex flex-wrap items-center gap-0 border border-white/20 bg-[#111111]/95 text-[#F7F6F2] backdrop-blur-md shadow-2xl">
            <Link
              href="/propuestas"
              className="flex items-center gap-1.5 border-r border-white/15 px-3 py-2.5 text-[11px] font-medium tracking-[0.1em] uppercase transition hover:bg-white/10 whitespace-nowrap"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Propuestas</span>
            </Link>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="flex items-center gap-1.5 border-r border-white/15 px-3 py-2.5 text-[11px] font-medium tracking-[0.1em] uppercase transition hover:bg-white/10 whitespace-nowrap"
            >
              <FileText className="h-3.5 w-3.5" />
              <span>Diagnóstico &amp; correo</span>
            </button>

            <div className="flex items-center border-r border-white/15">
              <Link
                href={`/propuestas/${prev.slug}`}
                className="p-2.5 transition hover:bg-white/10"
                title={`Anterior: ${prev.name}`}
                aria-label={`Propuesta anterior: ${prev.name}`}
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </Link>
              <span className="font-mono text-[10px] tracking-widest text-white/70 px-1 select-none">
                {prospect.id}/10
              </span>
              <Link
                href={`/propuestas/${next.slug}`}
                className="p-2.5 transition hover:bg-white/10"
                title={`Siguiente: ${next.name}`}
                aria-label={`Propuesta siguiente: ${next.name}`}
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <button
              type="button"
              onClick={() => setCollapsed(true)}
              className="p-2.5 text-white/60 transition hover:bg-white/10 hover:text-white"
              title="Minimizar barra"
              aria-label="Minimizar barra de propuesta"
            >
              <Minimize2 className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </aside>

      {drawerOpen && (
        <div
          className="fixed inset-0 z-[100] flex justify-end bg-black/65 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label={`Diagnóstico y correo de ${prospect.name}`}
        >
          <button
            type="button"
            aria-label="Cerrar panel"
            className="flex-1 cursor-default"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="thin-scroll thin-scroll-dark relative h-full w-full max-w-lg overflow-y-auto border-l border-white/15 bg-[#111111] p-6 sm:p-8 text-[#F7F6F2] shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-white/15 pb-5">
              <div>
                <p className="font-mono text-[11px] tracking-[0.18em] uppercase text-white/55">
                  {prospect.id} / 10 · {prospect.district}
                </p>
                <h2
                  className="mt-1.5 text-3xl leading-tight font-normal"
                  style={{ fontFamily: "var(--font-instrument), Georgia, serif" }}
                >
                  {prospect.name}
                </h2>
                <a
                  href={prospect.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-block text-xs text-white/65 underline underline-offset-4 hover:text-white"
                >
                  {prospect.websiteUrl}
                </a>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="border border-white/20 p-2 text-white/75 transition hover:bg-white hover:text-black"
                aria-label="Cerrar panel"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-6 space-y-6">
              <div className="border border-white/15 bg-white/[0.03] p-4">
                <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-white/50">
                  Contacto público verificado
                </p>
                <div className="mt-2 flex items-center justify-between gap-3">
                  <span className="truncate font-mono text-xs text-white">
                    {prospect.email}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(prospect.email, "email")}
                    className="flex shrink-0 items-center gap-1.5 border border-white/20 px-2.5 py-1.5 text-[10px] uppercase tracking-[0.12em] transition hover:bg-white hover:text-black"
                  >
                    {copied === "email" ? (
                      <>
                        <Check className="h-3 w-3" />
                        Copiado
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        Copiar
                      </>
                    )}
                  </button>
                </div>
                <p className="mt-2 text-xs text-white/65">
                  Tel.: {prospect.phone} · {prospect.address}
                </p>
              </div>

              <div>
                <h3 className="font-mono text-[10px] tracking-[0.18em] uppercase text-white/50">
                  Hallazgos reales en su web actual
                </h3>
                <ul className="mt-3 space-y-3">
                  {prospect.findings.map((f) => (
                    <li
                      key={f.title}
                      className="border-b border-white/10 pb-3 last:border-none"
                    >
                      <p className="text-xs font-semibold text-white">{f.title}</p>
                      <p className="mt-1 text-xs leading-relaxed text-white/75">
                        {f.detail}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="border-t border-white/12 pt-5">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-mono text-[10px] tracking-[0.18em] uppercase text-white/50">
                    Borrador de correo comercial
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopy(
                        `Asunto: ${prospect.emailSubject}\n\n${prospect.emailBody}`,
                        "draft"
                      )
                    }
                    className="flex items-center gap-1.5 border border-white/20 px-2.5 py-1 text-[10px] uppercase tracking-[0.12em] transition hover:bg-white hover:text-black"
                  >
                    {copied === "draft" ? (
                      <>
                        <Check className="h-3 w-3" />
                        Copiado
                      </>
                    ) : (
                      <>
                        <Mail className="h-3 w-3" />
                        Copiar correo
                      </>
                    )}
                  </button>
                </div>
                <p className="mt-3 font-mono text-[11px] text-white/75">
                  Asunto: <span className="text-white">{prospect.emailSubject}</span>
                </p>
                <pre className="mt-2 whitespace-pre-wrap border border-white/12 bg-black/40 p-3.5 font-sans text-xs leading-relaxed text-white/80">
                  {prospect.emailBody}
                </pre>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
