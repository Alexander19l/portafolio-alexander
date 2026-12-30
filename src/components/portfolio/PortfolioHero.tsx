"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";

const EASE = [0.22, 1, 0.36, 1] as const;

export function PortfolioHero() {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "14%"]);
  const leftCardY = useTransform(scrollYProgress, [0, 1], [0, -28]);
  const centerCardY = useTransform(scrollYProgress, [0, 1], [0, -48]);
  const rightCardY = useTransform(scrollYProgress, [0, 1], [0, -24]);

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden bg-[#0F0E0D] text-white"
    >
      {/* Full-bleed atmospheric 35mm dark studio photography with subtle parallax */}
      <motion.img
        src="/images/portfolio-hero.webp"
        alt="Mesa de trabajo editorial y herramientas de diseño de Alexander"
        style={{ y: bgY }}
        initial={{ scale: 1.06, opacity: 0.35 }}
        animate={{ scale: 1, opacity: 0.55 }}
        transition={{ duration: 1.1, ease: EASE }}
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center will-change-transform"
      />

      {/* Deep editorial scrim matching reference tone & contrast */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, rgba(0,0,0,0.68) 0%, rgba(15,14,13,0.45) 45%, rgba(15,14,13,0.88) 92%, #0F0E0D 100%)",
        }}
      />
      <div className="film-grain pointer-events-none absolute inset-0 opacity-[0.06]" />

      {/* Centered editorial headline stack */}
      <div className="relative z-10 mx-auto max-w-5xl px-5 sm:px-8 pt-12 sm:pt-18 lg:pt-22 text-center">
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: EASE }}
          className="font-mono text-[10px] sm:text-[11px] tracking-[0.22em] uppercase text-white/70"
        >
          Alexander · Desarrollo Web &amp; Consultoría de Sistemas · Lima
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.72, delay: 0.08, ease: EASE }}
          className="mt-5 text-[38px] leading-[1.03] sm:text-6xl lg:text-[78px] font-normal tracking-[-0.02em] text-white text-balance"
          style={{ fontFamily: "var(--font-jakarta), sans-serif", fontWeight: 500 }}
        >
          Un buen sitio web{" "}
          <span
            className="block sm:inline italic font-normal"
            style={{ fontFamily: "var(--font-instrument), Georgia, serif" }}
          >
            hace real
          </span>{" "}
          tu negocio
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.18, ease: EASE }}
          className="mx-auto mt-5 max-w-xl text-sm sm:text-base leading-relaxed text-white/78"
        >
          Diseño páginas web a medida con dirección editorial, velocidad real y
          herramientas funcionales pensadas para impulsar negocios reales.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.28, ease: EASE }}
          className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5"
        >
          <a
            href="#portafolio"
            className="inline-flex w-full sm:w-auto items-center justify-center gap-2 bg-[#ECEAE4] px-8 py-3.5 text-[11px] font-bold tracking-[0.16em] uppercase text-[#111111] transition hover:bg-white active:scale-[0.98]"
          >
            <span>Explorar 15 proyectos</span>
            <ArrowDownRight className="h-4 w-4" />
          </a>
          <Link
            href="/propuestas"
            className="inline-flex w-full sm:w-auto items-center justify-center gap-2 border border-white/35 bg-black/30 px-6 py-3.5 text-[11px] font-semibold tracking-[0.16em] uppercase text-white backdrop-blur-sm transition hover:bg-white/15 active:scale-[0.98]"
          >
            <span>Ver propuestas Lima</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.42 }}
          className="mt-4 font-mono text-[10px] tracking-[0.12em] uppercase text-white/55"
        >
          Diseño a medida · 15 proyectos de muestra · Todo interactivo
        </motion.p>
      </div>

      {/* Signature 3 overlapping slightly-tilted showcase cards */}
      <div className="relative z-10 mx-auto mt-12 sm:mt-16 max-w-[1380px] px-4 sm:px-6 pb-8 md:pb-0">
        <div className="grid grid-cols-1 md:grid-cols-12 items-end gap-5 md:gap-0">
          {/* Left card — Botanical floral (Alore) */}
          <motion.div
            style={{ y: leftCardY }}
            initial={{ opacity: 0, y: 40, rotate: -3.5 }}
            animate={{ opacity: 1, y: 0, rotate: 0 }}
            transition={{ duration: 0.8, delay: 0.34, ease: EASE }}
            className="relative md:col-span-4 md:-mr-8 z-10 md:origin-bottom-right md:-rotate-[2.5deg] hover:z-30"
          >
            <Link
              href="/proyectos/alore-diseno-floral"
              className="group block overflow-hidden border border-white/20 bg-[#F5F0E8] shadow-[0_24px_60px_rgba(0,0,0,0.55)] transition-transform duration-300 md:hover:rotate-[2.5deg] hover:-translate-y-2.5"
            >
              <div className="flex items-center justify-between gap-2 border-b border-[#2A241E]/15 bg-[#F5F0E8] px-3.5 py-2 text-[9px] font-mono tracking-[0.14em] uppercase text-[#2A241E]">
                <span className="truncate">02 · Alore Diseño Floral</span>
                <span className="shrink-0 group-hover:translate-x-0.5 transition">
                  Abrir ↗
                </span>
              </div>
              <div className="aspect-[16/10] w-full overflow-hidden bg-[#EDE6DA]">
                <img
                  src="/images/previews/alore-diseno-floral.webp"
                  alt="Vista previa funcional de Alore Diseño Floral"
                  className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-[1.04]"
                />
              </div>
            </Link>
          </motion.div>

          {/* Center front card — Dark high-contrast barbershop (Cirujanos Barber Studio) */}
          <motion.div
            style={{ y: centerCardY }}
            initial={{ opacity: 0, y: 52 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.25, ease: EASE }}
            className="relative md:col-span-4 z-20 md:-mt-8 hover:z-30 order-first md:order-none"
          >
            <Link
              href="/proyectos/cirujanos-barber-studio"
              className="group block overflow-hidden border border-white/30 bg-[#141414] shadow-[0_32px_80px_rgba(0,0,0,0.75)] transition-transform duration-300 hover:-translate-y-3"
            >
              <div className="flex items-center justify-between gap-2 border-b border-white/15 bg-[#1B1A19] px-4 py-2.5 text-[9px] font-mono tracking-[0.14em] uppercase text-[#F2EFE9]">
                <span className="truncate">
                  01 · Cirujanos Barber Studio{" "}
                  <span className="hidden sm:inline">· Lince</span>
                </span>
                <span className="shrink-0 text-[#B08D57] group-hover:translate-x-0.5 transition">
                  Ver en vivo ↗
                </span>
              </div>
              <div className="aspect-[16/10] w-full overflow-hidden bg-[#141414]">
                <img
                  src="/images/previews/cirujanos-barber-studio.webp"
                  alt="Vista previa funcional de Cirujanos Barber Studio"
                  className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-[1.04]"
                />
              </div>
            </Link>
          </motion.div>

          {/* Right card — Minimalist ceramics (Altamar Ceramics) */}
          <motion.div
            style={{ y: rightCardY }}
            initial={{ opacity: 0, y: 40, rotate: 3.5 }}
            animate={{ opacity: 1, y: 0, rotate: 0 }}
            transition={{ duration: 0.8, delay: 0.4, ease: EASE }}
            className="relative md:col-span-4 md:-ml-8 z-10 md:origin-bottom-left md:rotate-[2.5deg] hover:z-30"
          >
            <Link
              href="/proyectos/altamar-ceramics"
              className="group block overflow-hidden border border-white/20 bg-[#F1EFEA] shadow-[0_24px_60px_rgba(0,0,0,0.55)] transition-transform duration-300 md:hover:-rotate-[2.5deg] hover:-translate-y-2.5"
            >
              <div className="flex items-center justify-between gap-2 border-b border-[#282522]/15 bg-[#F1EFEA] px-3.5 py-2 text-[9px] font-mono tracking-[0.14em] uppercase text-[#282522]">
                <span className="truncate">03 · Altamar Ceramics</span>
                <span className="shrink-0 group-hover:translate-x-0.5 transition">
                  Abrir ↗
                </span>
              </div>
              <div className="aspect-[16/10] w-full overflow-hidden bg-[#E7E3DA]">
                <img
                  src="/images/previews/altamar-ceramics.webp"
                  alt="Vista previa funcional de Altamar Ceramics"
                  className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-[1.04]"
                />
              </div>
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
