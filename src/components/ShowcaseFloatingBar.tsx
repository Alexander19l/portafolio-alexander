"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  FileText,
  Minimize2,
  Maximize2,
  X,
  Check,
} from "lucide-react";
import type { ProjectItem } from "@/data/projects";

interface ShowcaseFloatingBarProps {
  project: ProjectItem;
  prev: ProjectItem;
  next: ProjectItem;
}

export function ShowcaseFloatingBar({
  project,
  prev,
  next,
}: ShowcaseFloatingBarProps) {
  const searchParams = useSearchParams();
  const isClean = searchParams.get("clean") === "1";
  const [collapsed, setCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  if (isClean) return null;

  return (
    <>
      {/* Discreet collapsible floating bar */}
      <aside
        aria-label="Navegación de caso de estudio"
        className="fixed bottom-4 left-4 z-[90] max-w-[calc(100vw-2rem)]"
      >
        {collapsed ? (
          <button
            type="button"
            onClick={() => setCollapsed(false)}
            className="flex items-center gap-2 border border-white/20 bg-[#111111]/95 px-3 py-2 text-[11px] font-medium tracking-[0.12em] uppercase text-[#F7F6F2] backdrop-blur-md transition hover:bg-black"
            title="Mostrar barra de portafolio"
          >
            <Maximize2 className="h-3.5 w-3.5" />
            <span>{project.index}/17</span>
          </button>
        ) : (
          <div className="flex flex-wrap items-center gap-0 border border-white/20 bg-[#111111]/95 text-[#F7F6F2] backdrop-blur-md shadow-2xl">
            <Link
              href="/#portafolio"
              className="flex items-center gap-1.5 border-r border-white/15 px-3 py-2.5 text-[11px] font-medium tracking-[0.1em] uppercase transition hover:bg-white/10 whitespace-nowrap"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Portafolio</span>
            </Link>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="flex items-center gap-1.5 border-r border-white/15 px-3 py-2.5 text-[11px] font-medium tracking-[0.1em] uppercase transition hover:bg-white/10 whitespace-nowrap"
            >
              <FileText className="h-3.5 w-3.5" />
              <span>Ficha &amp; plan</span>
            </button>

            <div className="flex items-center border-r border-white/15">
              <Link
                href={`/proyectos/${prev.slug}`}
                className="p-2.5 transition hover:bg-white/10"
                title={`Anterior: ${prev.name}`}
                aria-label={`Proyecto anterior: ${prev.name}`}
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </Link>
              <span className="font-mono text-[10px] tracking-widest text-white/70 px-1 select-none">
                {project.index}/17
              </span>
              <Link
                href={`/proyectos/${next.slug}`}
                className="p-2.5 transition hover:bg-white/10"
                title={`Siguiente: ${next.name}`}
                aria-label={`Proyecto siguiente: ${next.name}`}
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <button
              type="button"
              onClick={() => setCollapsed(true)}
              className="p-2.5 text-white/60 transition hover:bg-white/10 hover:text-white"
              title="Minimizar barra"
              aria-label="Minimizar barra de portafolio"
            >
              <Minimize2 className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </aside>

      {/* Slide-over dossier drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-[100] flex justify-end bg-black/65 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label={`Ficha técnica de ${project.name}`}
        >
          <button
            type="button"
            aria-label="Cerrar ficha"
            className="flex-1 cursor-default"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="thin-scroll thin-scroll-dark relative h-full w-full max-w-lg overflow-y-auto border-l border-white/15 bg-[#111111] p-6 sm:p-8 text-[#F7F6F2] shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-white/15 pb-5">
              <div>
                <p className="font-mono text-[11px] tracking-[0.18em] uppercase text-white/55">
                  Caso {project.index} / 17 · {project.sector}
                </p>
                <h2
                  className="mt-1.5 text-3xl leading-tight font-normal"
                  style={{ fontFamily: "var(--font-instrument), Georgia, serif" }}
                >
                  {project.name}
                </h2>
                <p className="mt-1 text-xs text-white/60">{project.location}</p>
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
              <div>
                <h3 className="font-mono text-[10px] tracking-[0.18em] uppercase text-white/50">
                  Descripción del proyecto
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-white/85">
                  {project.summary}
                </p>
              </div>

              <div className="border-t border-white/12 pt-5">
                <h3 className="font-mono text-[10px] tracking-[0.18em] uppercase text-white/50">
                  Elección de diseño — {project.designStyle}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-white/80">
                  {project.designChoice}
                </p>

                <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {project.palette.map((sw) => (
                    <div key={sw.hex} className="border border-white/15 p-2">
                      <div
                        className="h-7 w-full border border-white/10"
                        style={{ backgroundColor: sw.hex }}
                      />
                      <p className="mt-1.5 text-[10px] font-medium text-white/85 truncate">
                        {sw.name}
                      </p>
                      <p className="font-mono text-[10px] text-white/50">
                        {sw.hex}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  <span className="border border-white/15 px-2.5 py-1 font-mono text-[10px] text-white/75">
                    Display: {project.fonts.display}
                  </span>
                  <span className="border border-white/15 px-2.5 py-1 font-mono text-[10px] text-white/75">
                    Cuerpo: {project.fonts.body}
                  </span>
                  {project.fonts.mono && (
                    <span className="border border-white/15 px-2.5 py-1 font-mono text-[10px] text-white/75">
                      Mono: {project.fonts.mono}
                    </span>
                  )}
                </div>
              </div>

              <div className="border-t border-white/12 pt-5">
                <h3 className="font-mono text-[10px] tracking-[0.18em] uppercase text-white/50">
                  Planificación realizada
                </h3>
                <ol className="mt-3 space-y-3">
                  {project.planning.map((step) => (
                    <li
                      key={step.phase}
                      className="grid grid-cols-[2.25rem_1fr] gap-2 border-b border-white/10 pb-3 last:border-none"
                    >
                      <span className="font-mono text-xs text-white/45 pt-0.5">
                        {step.phase}
                      </span>
                      <div>
                        <p className="text-xs font-semibold tracking-wide uppercase text-white">
                          {step.title}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-white/75">
                          {step.detail}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="border-t border-white/12 pt-5">
                <h3 className="font-mono text-[10px] tracking-[0.18em] uppercase text-white/50">
                  Funcionalidades activas en esta página
                </h3>
                <ul className="mt-3 space-y-2">
                  {project.interactiveHighlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 text-xs text-white/80"
                    >
                      <Check className="h-3.5 w-3.5 mt-0.5 shrink-0 text-[#D9F93B]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="border-t border-white/15 pt-5 flex items-center justify-between gap-3">
                <Link
                  href="/#portafolio"
                  className="border border-white/25 px-4 py-2.5 text-[11px] font-medium tracking-[0.12em] uppercase transition hover:bg-white/10"
                >
                  ← Volver al portafolio
                </Link>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="bg-white px-4 py-2.5 text-[11px] font-semibold tracking-[0.12em] uppercase text-black transition hover:bg-[#EAE8E3]"
                >
                  Seguir explorando
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
