"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, Check, Copy, Mail } from "lucide-react";

const EMAIL = "gatodurmiendo1342@gmail.com";
const INSTAGRAM = "https://www.instagram.com/alexander_19lk/";
const GITHUB = "https://github.com/Alexander19l";

const EASE = [0.22, 1, 0.36, 1] as const;

export function ContactFooter() {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  return (
    <footer
      id="contacto"
      className="bg-[#F7F6F2] text-[#111111] border-t border-black/15 pt-20 sm:pt-24 pb-12"
    >
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 border-b border-black/15 pb-16 items-end">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65, ease: EASE }}
            className="lg:col-span-8"
          >
            <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-black/55">
              Contacto directo · Disponible para proyectos
            </p>
            <h2
              className="mt-3 text-4xl sm:text-5xl lg:text-[62px] leading-[1.03] font-normal tracking-[-0.02em]"
              style={{ fontFamily: "var(--font-instrument), Georgia, serif" }}
            >
              ¿Tienes una web antigua o una idea{" "}
              <span className="italic">para mejorar?</span>
            </h2>

            {/* Direct links */}
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href={`mailto:${EMAIL}`}
                className="inline-flex items-center gap-2.5 bg-[#111111] px-6 py-3.5 text-xs font-semibold tracking-[0.06em] text-white transition hover:bg-black active:scale-[0.98]"
              >
                <Mail className="h-4 w-4" />
                <span>{EMAIL}</span>
              </a>

              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-2 border border-black/30 bg-white px-4 py-3.5 text-[11px] font-semibold tracking-[0.12em] uppercase text-[#111111] transition hover:border-black active:scale-[0.98]"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    <span>Correo copiado</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copiar correo</span>
                  </>
                )}
              </button>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-6">
              <a
                href={INSTAGRAM}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 border-b border-black pb-1 text-xs font-semibold tracking-[0.12em] uppercase transition hover:opacity-65"
              >
                <span>Instagram · @alexander_19lk</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
              <a
                href={GITHUB}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 border-b border-black pb-1 text-xs font-semibold tracking-[0.12em] uppercase transition hover:opacity-65"
              >
                <span>GitHub · @Alexander19l</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </motion.div>

          {/* Mascot #3 — laptop thumbs up */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65, delay: 0.1, ease: EASE }}
            className="lg:col-span-4 flex lg:justify-end"
          >
            <motion.div
              whileHover={{ y: -3 }}
              transition={{ type: "spring", stiffness: 300, damping: 24 }}
              className="border border-black/15 bg-white p-6 flex items-center gap-5 w-full max-w-sm"
            >
              <img
                src="/images/mascot/laptop.png"
                alt="Mascota del portafolio de Alexander trabajando en laptop"
                className="h-28 w-auto object-contain select-none shrink-0"
              />
              <div>
                <p className="font-mono text-[10px] tracking-[0.16em] uppercase text-black/50">
                  Respuesta directa
                </p>
                <p className="mt-1.5 text-sm font-medium leading-snug">
                  Escríbeme por correo o Instagram y coordinamos una revisión de
                  tu sitio.
                </p>
              </div>
            </motion.div>
          </motion.div>
        </div>

        {/* Colophon */}
        <div className="pt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 font-mono text-[10px] tracking-[0.12em] uppercase text-black/55">
          <p>© 2026 Alexander · Lince, Lima, Perú</p>
          <div className="flex flex-wrap items-center gap-6">
            <Link href="/#portafolio" className="hover:text-black transition">
              15 Proyectos
            </Link>
            <Link href="/propuestas" className="hover:text-black transition">
              Propuestas Lima
            </Link>
            <a
              href={GITHUB}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-black transition"
            >
              GitHub
            </a>
            <a
              href={INSTAGRAM}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-black transition"
            >
              Instagram
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
