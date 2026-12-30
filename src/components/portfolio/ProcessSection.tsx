"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";

const EASE = [0.22, 1, 0.36, 1] as const;

export function ProcessSection() {
  const steps = [
    {
      num: "01",
      title: "Entender el negocio real",
      desc: "Antes de abrir el editor, analizo qué vende la empresa, qué dudas frenan a sus clientes y qué fallos tiene su presencia actual.",
    },
    {
      num: "02",
      title: "Dirección visual a medida",
      desc: "Defino paleta material, tipografías con personalidad propia y ritmo editorial acorde a ese rubro. Nunca repito una plantilla.",
    },
    {
      num: "03",
      title: "Construir herramientas útiles",
      desc: "Cada landing integra funciones que resuelven fricciones reales: cotizadores, reservas, filtros claros, triajes o catálogos.",
    },
    {
      num: "04",
      title: "Revisar pieza por pieza",
      desc: "Audito contraste, ortografía, tipografía, enlaces, velocidad y visualización en móvil y escritorio antes de publicar online 24/7.",
    },
  ];

  return (
    <section
      id="proceso"
      className="bg-[#111111] text-[#F7F6F2] border-t border-white/15 py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 border-b border-white/15 pb-12 items-end">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65, ease: EASE }}
            className="lg:col-span-8"
          >
            <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-white/55">
              Metodología &amp; Criterio Editorial
            </p>
            <h2
              className="mt-3 text-4xl sm:text-5xl lg:text-[54px] leading-[1.06] font-normal tracking-[-0.02em]"
              style={{ fontFamily: "var(--font-instrument), Georgia, serif" }}
            >
              Cómo planifico cada sitio para que{" "}
              <span className="italic">funcione y se recuerde</span>
            </h2>
          </motion.div>

          {/* Mascot #2 — discreetly framed thinking pose */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65, delay: 0.1, ease: EASE }}
            className="lg:col-span-4 flex lg:justify-end"
          >
            <div className="inline-flex items-center gap-4 border border-white/15 bg-white/[0.03] px-5 py-4">
              <motion.img
                src="/images/mascot/idea.png"
                alt="Mascota del portafolio de Alexander pensando ideas de diseño"
                className="h-24 w-auto object-contain select-none"
                animate={{ rotate: [-1.5, 1.5, -1.5] }}
                transition={{ duration: 5.2, repeat: Infinity, ease: "easeInOut" }}
              />
              <div className="text-left max-w-[160px]">
                <p className="font-mono text-[10px] tracking-[0.14em] uppercase text-white/50">
                  Regla #1
                </p>
                <p className="mt-1 text-xs leading-snug text-white/85">
                  Primero se resuelve el problema. Luego se afina la forma.
                </p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* 4-column Swiss grid steps */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-b border-white/15">
          {steps.map((step, idx) => (
            <motion.div
              key={step.num}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, delay: idx * 0.08, ease: EASE }}
              className={`py-8 sm:p-7 border-b sm:border-b-0 border-white/15 last:border-b-0 transition-colors hover:bg-white/[0.025] ${
                idx < 3 ? "lg:border-r lg:border-white/15" : ""
              } ${idx % 2 === 0 ? "sm:border-r sm:border-white/15" : ""}`}
            >
              <p className="font-mono text-xs tracking-[0.16em] text-white/45">
                {step.num}
              </p>
              <h3 className="mt-4 text-lg font-semibold tracking-tight text-white">
                {step.title}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-white/68">
                {step.desc}
              </p>
            </motion.div>
          ))}
        </div>

        {/* Live Lima Proposals callout */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.65, ease: EASE }}
          className="mt-12 flex flex-col md:flex-row md:items-center justify-between gap-6 border border-white/20 bg-white/[0.04] p-7 sm:p-9"
        >
          <div className="max-w-2xl">
            <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-white/55">
              Archivo comercial · 10 distritos de Lima
            </p>
            <h3
              className="mt-2 text-2xl sm:text-3xl font-normal"
              style={{ fontFamily: "var(--font-instrument), Georgia, serif" }}
            >
              Propuestas web personalizadas para empresas reales de Lima
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-white/70">
              Explora las 10 muestras iniciales de rediseño creadas para
              negocios de Lince, Jesús María, Pueblo Libre, San Borja, Breña,
              Magdalena, Surquillo, Surco, La Molina y San Miguel.
            </p>
          </div>
          <Link
            href="/propuestas"
            className="inline-flex shrink-0 items-center justify-center gap-2 bg-white px-7 py-3.5 text-[11px] font-bold tracking-[0.16em] uppercase text-[#111111] transition hover:bg-[#E7E4DC]"
          >
            <span>Ver propuestas</span>
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
