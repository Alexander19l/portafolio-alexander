"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Check, X } from "lucide-react";
import type { ProjectItem } from "@/data/projects";

interface ProjectDossierModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export function ProjectDossierModal({
  project,
  onClose,
}: ProjectDossierModalProps) {
  useEffect(() => {
    if (!project) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "";
    };
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={`Ficha y planificación de ${project.name}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 sm:p-6 backdrop-blur-[3px]"
        >
          <button
            type="button"
            aria-label="Cerrar modal"
            onClick={onClose}
            className="absolute inset-0 cursor-default"
          />
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="thin-scroll relative z-10 max-h-[90vh] w-full max-w-4xl overflow-y-auto border border-black/20 bg-[#F7F6F2] text-[#111111] shadow-2xl"
          >
            {/* Top bar */}
            <div className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-black/15 bg-[#F7F6F2] px-6 py-4">
              <div className="min-w-0">
                <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-black/55">
                  Ficha técnica {project.index} / 17 · {project.category}
                </p>
                <h2
                  className="mt-0.5 truncate text-2xl sm:text-3xl font-normal"
                  style={{ fontFamily: "var(--font-instrument), Georgia, serif" }}
                >
                  {project.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="shrink-0 border border-black/25 p-2 transition hover:bg-[#111111] hover:text-white"
                aria-label="Cerrar ficha"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Preview banner */}
            <div className="border-b border-black/15 bg-[#141414]">
              <img
                src={project.previewImage}
                alt={`Captura real del sitio funcional de ${project.name}`}
                className="w-full max-h-[360px] object-cover object-top"
              />
            </div>

            {/* Body */}
            <div className="p-6 sm:p-8 space-y-7">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                <div className="md:col-span-7 space-y-3">
                  <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-black/50">
                    Contexto &amp; descripción de la página
                  </p>
                  <p className="text-[15px] leading-relaxed text-[#1E1E1C]">
                    {project.summary}
                  </p>
                  <p className="text-xs text-black/60">
                    <strong>Referencia real:</strong> {project.location} — {project.realContext}
                  </p>
                </div>

                <div className="md:col-span-5 border-t md:border-t-0 md:border-l border-black/15 pt-5 md:pt-0 md:pl-6 space-y-4">
                  <div>
                    <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-black/50">
                      Sistema tipográfico
                    </p>
                    <p className="mt-1 text-sm font-medium">{project.fonts.display}</p>
                    <p className="text-xs text-black/65">
                      Cuerpo: {project.fonts.body}
                      {project.fonts.mono ? ` · Mono: ${project.fonts.mono}` : ""}
                    </p>
                  </div>
                  <div>
                    <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-black/50">
                      Paleta cromática
                    </p>
                    <div className="mt-2 grid grid-cols-2 gap-2">
                      {project.palette.map((sw) => (
                        <div key={sw.hex} className="flex items-center gap-2">
                          <span
                            className="h-5 w-5 shrink-0 border border-black/20"
                            style={{ backgroundColor: sw.hex }}
                          />
                          <div className="min-w-0">
                            <p className="truncate text-[10px] font-medium leading-tight">
                              {sw.name}
                            </p>
                            <p className="font-mono text-[9px] text-black/55">
                              {sw.hex}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="border-t border-black/15 pt-6">
                <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-black/50">
                  Elección de diseño — {project.designStyle}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-[#222220]">
                  {project.designChoice}
                </p>
              </div>

              <div className="border-t border-black/15 pt-6">
                <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-black/50">
                  Planificación paso a paso
                </p>
                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {project.planning.map((step) => (
                    <div
                      key={step.phase}
                      className="border border-black/15 bg-white p-4"
                    >
                      <p className="font-mono text-[10px] tracking-[0.16em] uppercase text-black/50">
                        Fase {step.phase}
                      </p>
                      <p className="mt-1 text-sm font-semibold">{step.title}</p>
                      <p className="mt-1.5 text-xs leading-relaxed text-black/75">
                        {step.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t border-black/15 pt-6">
                <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-black/50">
                  Funcionalidades reales implementadas
                </p>
                <ul className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {project.interactiveHighlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 border border-black/10 bg-white/80 p-3 text-xs leading-snug"
                    >
                      <Check className="h-3.5 w-3.5 mt-0.5 shrink-0 text-[#111111]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="border-t border-black/15 pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <p className="text-xs text-black/55">
                  Todas las demos son 100% interactivas y funcionan en escritorio y móvil.
                </p>
                <Link
                  href={`/proyectos/${project.slug}`}
                  className="inline-flex items-center justify-center gap-2 bg-[#111111] px-7 py-3.5 text-[11px] font-bold tracking-[0.15em] uppercase text-white transition hover:bg-black"
                >
                  <span>Abrir página funcional</span>
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
