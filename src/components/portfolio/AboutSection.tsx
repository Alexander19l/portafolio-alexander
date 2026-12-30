"use client";

import { motion } from "framer-motion";

const EASE = [0.22, 1, 0.36, 1] as const;

export function AboutSection() {
  const pillars = [
    {
      num: "01",
      title: "Calidad de sistemas",
      desc: "Llevo la disciplina de la consultoría de sistemas al desarrollo web: código claro, procesos medibles y soluciones sólidas que no fallan a los pocos meses.",
    },
    {
      num: "02",
      title: "Alcance real para todos",
      desc: "Un sistema o página web sirve cuando cualquier persona la entiende, carga rápido desde un celular y resuelve lo que busca sin enredos.",
    },
    {
      num: "03",
      title: "Rediseño con impacto visual",
      desc: "Transformo sitios antiguos y plantillas genéricas en piezas actuales con dirección de arte a medida, pensadas para transmitir confianza real.",
    },
  ];

  return (
    <section
      id="sobre-mi"
      className="bg-white text-[#111111] border-t border-black/15 py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left column: bio */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65, ease: EASE }}
            className="lg:col-span-7"
          >
            <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-black/55">
              Sobre mí · Lince, Lima
            </p>
            <h2
              className="mt-3 text-4xl sm:text-5xl leading-[1.08] font-normal tracking-[-0.02em]"
              style={{ fontFamily: "var(--font-instrument), Georgia, serif" }}
            >
              Sistemas que ordenan negocios.{" "}
              <span className="italic">Diseño que no parece plantilla.</span>
            </h2>

            <div className="mt-6 space-y-4 text-[15px] sm:text-base leading-relaxed text-black/78 max-w-2xl">
              <p>
                Soy <strong>Alexander</strong>, tengo 21 años y vivo en Lince,
                Lima. Soy programador, desarrollador web y estoy en formación
                como consultor de sistemas.
              </p>
              <p>
                Me dedico a ayudar a empresas y emprendimientos a dar un salto
                real: mejorar la calidad de sus sistemas internos, hacer que sus
                plataformas web lleguen con claridad a todas las personas y
                transformar páginas anticuadas en experiencias actuales que
                impactan visualmente sin sacrificar velocidad ni funcionalidad.
              </p>
            </div>

            <div className="mt-10 border-t border-black/15">
              {pillars.map((pillar, idx) => (
                <motion.div
                  key={pillar.num}
                  initial={{ opacity: 0, x: -12 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.5, delay: idx * 0.08, ease: EASE }}
                  className="grid grid-cols-1 sm:grid-cols-[3.5rem_14rem_1fr] gap-2 sm:gap-5 border-b border-black/15 py-5"
                >
                  <span className="font-mono text-xs text-black/45 pt-0.5">
                    {pillar.num}
                  </span>
                  <h3 className="text-sm font-semibold tracking-tight text-[#111111]">
                    {pillar.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-black/70">
                    {pillar.desc}
                  </p>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Right column: Mascot #1 (tasteful, single pose with calm breathing room) */}
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7, delay: 0.12, ease: EASE }}
            className="lg:col-span-5 lg:pl-6"
          >
            <motion.div
              whileHover={{ y: -4 }}
              transition={{ type: "spring", stiffness: 280, damping: 24 }}
              className="border border-black/15 bg-[#F7F6F2] p-8 sm:p-10 flex flex-col items-center text-center"
            >
              <motion.div
                animate={{ y: [0, -5, 0] }}
                transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
                className="relative flex h-64 sm:h-72 w-full items-center justify-center"
              >
                <img
                  src="/images/mascot/saludo.png"
                  alt="Mascota del portafolio de Alexander saludando"
                  className="max-h-full w-auto object-contain select-none"
                />
              </motion.div>
              <div className="mt-6 w-full border-t border-black/15 pt-5 text-left space-y-2">
                <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.14em] uppercase text-black/55">
                  <span>Base</span>
                  <span className="text-[#111111]">Lince, Lima · PE</span>
                </div>
                <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.14em] uppercase text-black/55">
                  <span>Edad</span>
                  <span className="text-[#111111]">21 años</span>
                </div>
                <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.14em] uppercase text-black/55">
                  <span>Enfoque</span>
                  <span className="text-[#111111]">Web &amp; Consultoría</span>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
