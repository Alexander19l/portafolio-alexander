"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, FileText, Search } from "lucide-react";
import { CATEGORIES, PROJECTS, type ProjectCategory, type ProjectItem } from "@/data/projects";
import { ProjectDossierModal } from "./ProjectDossierModal";

const EASE = [0.22, 1, 0.36, 1] as const;

export function ProjectShowcaseSection() {
  const [selectedCategory, setSelectedCategory] = useState<ProjectCategory | "Todos">("Todos");
  const [query, setQuery] = useState("");
  const [activeDossier, setActiveDossier] = useState<ProjectItem | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PROJECTS.filter((p) => {
      const catOk = selectedCategory === "Todos" || p.category === selectedCategory;
      if (!catOk) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.sector.toLowerCase().includes(q) ||
        p.location.toLowerCase().includes(q) ||
        p.designStyle.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q)
      );
    });
  }, [selectedCategory, query]);

  return (
    <section
      id="portafolio"
      className="bg-[#F7F6F2] text-[#111111] border-t border-black/15 py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-10">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.65, ease: EASE }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 border-b border-black/15 pb-10 items-end"
        >
          <div className="lg:col-span-7">
            <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-black/55">
              Archivo seleccionado · 17 casos reales en Perú
            </p>
            <h2
              className="mt-3 text-4xl sm:text-5xl lg:text-[58px] leading-[1.04] font-normal tracking-[-0.02em]"
              style={{ fontFamily: "var(--font-instrument), Georgia, serif" }}
            >
              Cada empresa merece su propio{" "}
              <span className="italic">lenguaje visual</span>
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-sm sm:text-[15px] leading-relaxed text-black/75">
              Investigué 17 pequeñas y medianas empresas reales de Lima para
              construir 17 landings completamente distintas y funcionales — cero
              maquetas estáticas. En cada ficha puedes leer la elección de
              diseño y la planificación antes de abrir el sitio en vivo.
            </p>
          </div>
        </motion.div>

        {/* Filter toolbar */}
        <div className="mt-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-black/15 pb-6">
          <div className="flex flex-wrap items-center gap-2">
            {(["Todos", ...CATEGORIES] as const).map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`relative border px-3.5 py-2 text-[11px] font-semibold tracking-[0.1em] uppercase transition ${
                    active
                      ? "border-[#111111] bg-[#111111] text-white"
                      : "border-black/20 bg-transparent text-black/75 hover:border-black hover:text-black"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3">
            <label className="relative flex-1 sm:w-64 sm:flex-none">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-black/45" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar rubro, distrito o estilo..."
                className="w-full border border-black/25 bg-white py-2 pl-9 pr-3 text-xs outline-none placeholder:text-black/45 focus:border-black transition"
              />
            </label>
            <span className="font-mono text-[11px] tracking-[0.1em] text-black/55 whitespace-nowrap">
              {filtered.length}/17
            </span>
          </div>
        </div>

        {/* Cards grid */}
        {filtered.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="py-20 text-center border border-black/15 mt-8 bg-white"
          >
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-black/60">
              No hay proyectos que coincidan con “{query}”.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setSelectedCategory("Todos");
              }}
              className="mt-4 border border-black px-5 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] hover:bg-black hover:text-white transition"
            >
              Mostrar los 17 proyectos
            </button>
          </motion.div>
        ) : (
          <motion.div
            layout
            className="mt-10 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-x-7 gap-y-12"
          >
            <AnimatePresence mode="popLayout">
              {filtered.map((project, idx) => (
                <motion.article
                  key={project.slug}
                  layout
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{
                    duration: 0.48,
                    delay: Math.min((idx % 3) * 0.06, 0.18),
                    ease: EASE,
                  }}
                  className="group flex flex-col border border-black/15 bg-white transition-all duration-300 hover:border-black hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(17,17,17,0.08)]"
                >
                  {/* Clickable preview screenshot opens live functional site */}
                  <Link
                    href={`/proyectos/${project.slug}`}
                    className="relative block overflow-hidden border-b border-black/15 bg-[#191817] aspect-[16/10]"
                  >
                    <img
                      src={project.previewImage}
                      alt={`Vista previa real del sitio web funcional de ${project.name}`}
                      className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-[1.03]"
                      loading="lazy"
                    />
                    <div className="absolute left-3 top-3 border border-white/25 bg-[#111111]/88 px-2 py-1 font-mono text-[10px] tracking-[0.14em] text-white backdrop-blur-sm">
                      {project.index}
                    </div>
                    <div className="absolute right-3 bottom-3 bg-white px-2.5 py-1 text-[10px] font-bold tracking-[0.12em] uppercase text-[#111111] opacity-95 transition group-hover:bg-[#111111] group-hover:text-white">
                      Abrir en vivo ↗
                    </div>
                  </Link>

                  {/* Ficha content */}
                  <div className="flex flex-1 flex-col p-5 sm:p-6">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-mono text-[10px] tracking-[0.14em] uppercase text-black/50">
                          {project.sector}
                        </p>
                        <h3 className="mt-1 text-xl font-semibold tracking-[-0.01em] text-[#111111]">
                          <Link
                            href={`/proyectos/${project.slug}`}
                            className="hover:underline underline-offset-4"
                          >
                            {project.name}
                          </Link>
                        </h3>
                        <p className="mt-0.5 text-[11px] text-black/55">
                          {project.location}
                        </p>
                      </div>
                      <div
                        className="flex shrink-0 items-center -space-x-1 pt-1"
                        title="Paleta del diseño"
                      >
                        {project.palette.map((sw) => (
                          <span
                            key={sw.hex}
                            className="h-4 w-4 border border-black/20"
                            style={{ backgroundColor: sw.hex }}
                          />
                        ))}
                      </div>
                    </div>

                    {/* Description */}
                    <p className="mt-4 text-[13px] leading-relaxed text-black/75">
                      {project.summary}
                    </p>

                    {/* Design choice */}
                    <div className="mt-4 border-t border-black/10 pt-3.5">
                      <p className="font-mono text-[10px] tracking-[0.14em] uppercase text-black/50">
                        Elección de diseño ·{" "}
                        <span className="text-black/80">{project.designStyle}</span>
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-black/70 line-clamp-3">
                        {project.designChoice}
                      </p>
                    </div>

                    {/* Compact planning list */}
                    <div className="mt-4 border-t border-black/10 pt-3.5">
                      <p className="font-mono text-[10px] tracking-[0.14em] uppercase text-black/50">
                        Planificación
                      </p>
                      <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1.5">
                        {project.planning.map((step) => (
                          <p
                            key={step.phase}
                            className="truncate text-[11px] text-black/70"
                          >
                            <span className="font-mono text-[10px] text-black/45 mr-1">
                              {step.phase}
                            </span>
                            {step.title}
                          </p>
                        ))}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="mt-auto pt-5 flex items-center justify-between gap-2 border-t border-black/10">
                      <button
                        type="button"
                        onClick={() => setActiveDossier(project)}
                        className="inline-flex items-center gap-1.5 border border-black/25 px-3 py-2 text-[10px] font-semibold tracking-[0.12em] uppercase text-black/80 transition hover:border-black hover:text-black"
                      >
                        <FileText className="h-3.5 w-3.5" />
                        <span>Ver ficha y plan</span>
                      </button>
                      <Link
                        href={`/proyectos/${project.slug}`}
                        className="inline-flex items-center gap-1 bg-[#111111] px-3.5 py-2 text-[10px] font-bold tracking-[0.12em] uppercase text-white transition hover:bg-black"
                      >
                        <span>Abrir web</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </motion.article>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>

      {/* Expandable dossier modal */}
      <ProjectDossierModal
        project={activeDossier}
        onClose={() => setActiveDossier(null)}
      />
    </section>
  );
}
