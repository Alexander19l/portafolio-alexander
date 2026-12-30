"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  ChevronDown,
  Copy,
  Globe,
  Mail,
  MapPin,
  Phone,
} from "lucide-react";
import { PROSPECTS, type ProspectItem } from "@/data/prospects";

function ProposalCard({
  prospect,
  index,
}: {
  prospect: ProspectItem;
  index: number;
}) {
  const [emailOpen, setEmailOpen] = useState(false);
  const [copiedKey, setCopiedKey] = useState<"email" | "draft" | null>(null);

  function copyText(text: string, key: "email" | "draft") {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1800);
    });
  }

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 12 }}
      transition={{ duration: 0.42, delay: Math.min(index * 0.04, 0.24), ease: [0.22, 1, 0.36, 1] }}
      className="group flex flex-col border border-[#111111]/14 bg-white transition-shadow duration-300 hover:shadow-[0_18px_40px_rgba(17,17,17,0.08)]"
    >
      {/* Preview Image */}
      <Link
        href={prospect.livePath}
        className="block w-full overflow-hidden border-b border-[#111111]/12 bg-[#141414]"
      >
        <div className="flex items-center justify-between gap-2 border-b border-white/12 bg-[#111111] px-4 py-2.5 text-white">
          <span className="truncate font-mono text-[10px] tracking-[0.18em] uppercase text-white/90">
            {prospect.id} · {prospect.district}
          </span>
          <span className="shrink-0 font-mono text-[9.5px] tracking-[0.14em] uppercase text-white/65">
            {prospect.sector}
          </span>
        </div>
        <div className="aspect-[16/10] w-full overflow-hidden bg-[#141414]">
          <img
            src={prospect.previewImage}
            alt={`Muestra web diseñada para ${prospect.name} en ${prospect.district}`}
            className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          />
        </div>
      </Link>

      {/* Body */}
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2
              className="text-[28px] leading-[1.08] font-normal text-[#111111]"
              style={{ fontFamily: "var(--font-instrument), Georgia, serif" }}
            >
              {prospect.name}
            </h2>
            <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#111111]/60">
              <MapPin className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{prospect.address}</span>
            </p>
          </div>
          <Link
            href={prospect.livePath}
            className="flex h-10 w-10 shrink-0 items-center justify-center border border-[#111111]/18 text-[#111111] transition hover:bg-[#111111] hover:text-white"
            aria-label={`Abrir propuesta de ${prospect.name}`}
          >
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <p className="mt-3 text-[13.5px] leading-relaxed text-[#111111]/75">
          {prospect.summary}
        </p>

        {/* Verified contact block */}
        <div className="mt-4 space-y-1.5 border-y border-[#111111]/10 py-3 text-xs">
          <div className="flex items-center justify-between gap-2">
            <a
              href={`mailto:${prospect.email}`}
              className="flex min-w-0 items-center gap-1.5 font-mono text-[11px] text-[#111111] hover:underline"
            >
              <Mail className="h-3.5 w-3.5 shrink-0 text-[#111111]/55" />
              <span className="truncate">{prospect.email}</span>
            </a>
            <button
              type="button"
              onClick={() => copyText(prospect.email, "email")}
              className="flex shrink-0 items-center gap-1 border border-[#111111]/18 px-2 py-1 font-mono text-[9.5px] uppercase tracking-[0.12em] text-[#111111]/75 transition hover:bg-[#111111] hover:text-white"
            >
              {copiedKey === "email" ? (
                <>
                  <Check className="h-3 w-3" />
                  OK
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" />
                  Copiar
                </>
              )}
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[#111111]/62">
            <span className="flex items-center gap-1.5">
              <Phone className="h-3.5 w-3.5 shrink-0" />
              {prospect.phone}
            </span>
            <a
              href={prospect.websiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 underline underline-offset-4 hover:text-[#111111]"
            >
              <Globe className="h-3.5 w-3.5 shrink-0" />
              Web actual
            </a>
          </div>
        </div>

        {/* Real audit findings */}
        <div className="mt-4">
          <p className="font-mono text-[10px] tracking-[0.16em] uppercase text-[#111111]/50">
            Diagnóstico de su sitio actual
          </p>
          <ul className="mt-2 space-y-2">
            {prospect.findings.map((finding) => (
              <li
                key={finding.title}
                className="text-[12.5px] leading-snug text-[#111111]/78"
              >
                <span className="font-semibold text-[#111111]">
                  {finding.title}:
                </span>{" "}
                {finding.detail}
              </li>
            ))}
          </ul>
        </div>

        {/* Actions */}
        <div className="mt-5 flex flex-col gap-2 pt-1 sm:flex-row">
          <Link
            href={prospect.livePath}
            className="flex flex-1 items-center justify-center gap-2 bg-[#111111] px-4 py-3 text-[11px] font-semibold tracking-[0.14em] uppercase text-[#F7F6F2] transition hover:bg-[#2A2A2A]"
          >
            Ver propuesta viva
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
          <button
            type="button"
            onClick={() => setEmailOpen((prev) => !prev)}
            className="flex items-center justify-center gap-1.5 border border-[#111111]/20 px-4 py-3 text-[11px] font-medium tracking-[0.12em] uppercase text-[#111111] transition hover:bg-[#F7F6F2]"
          >
            Correo listo
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform duration-200 ${
                emailOpen ? "rotate-180" : ""
              }`}
            />
          </button>
        </div>

        {/* Expandable ready-to-send email draft */}
        <AnimatePresence initial={false}>
          {emailOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25 }}
              className="overflow-hidden"
            >
              <div className="mt-4 border border-[#111111]/12 bg-[#F7F6F2] p-4">
                <div className="flex items-center justify-between gap-2 border-b border-[#111111]/10 pb-2.5">
                  <p className="truncate font-mono text-[10px] text-[#111111]/70">
                    Asunto: <strong className="text-[#111111]">{prospect.emailSubject}</strong>
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      copyText(
                        `Para: ${prospect.email}\nAsunto: ${prospect.emailSubject}\n\n${prospect.emailBody}`,
                        "draft"
                      )
                    }
                    className="flex shrink-0 items-center gap-1 border border-[#111111]/20 bg-white px-2.5 py-1 font-mono text-[9.5px] uppercase tracking-[0.12em] transition hover:bg-[#111111] hover:text-white"
                  >
                    {copiedKey === "draft" ? (
                      <>
                        <Check className="h-3 w-3" />
                        Copiado
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        Copiar borrador
                      </>
                    )}
                  </button>
                </div>
                <pre className="mt-3 whitespace-pre-wrap font-sans text-[12px] leading-relaxed text-[#111111]/80">
                  {prospect.emailBody}
                </pre>
                <p className="mt-3 border-t border-[#111111]/10 pt-2 font-mono text-[10px] text-[#111111]/50">
                  Archivo local: {prospect.docPath}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.article>
  );
}

export function ProposalsDirectoryClient() {
  const [selectedDistrict, setSelectedDistrict] = useState<string>("Todos");

  const districts = [
    "Todos",
    ...Array.from(new Set(PROSPECTS.map((p) => p.district))),
  ];

  const filtered =
    selectedDistrict === "Todos"
      ? PROSPECTS
      : PROSPECTS.filter((p) => p.district === selectedDistrict);

  return (
    <div className="min-h-screen bg-[#F7F6F2] text-[#111111]">
      {/* Minimal Editorial Header */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0A0A0A]/95 text-[#F7F6F2] backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
          <Link
            href="/"
            className="flex items-center gap-2 text-xs font-medium tracking-[0.14em] uppercase text-white/85 transition hover:text-white whitespace-nowrap"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Portafolio</span>
          </Link>

          <Link
            href="/"
            className="text-sm font-semibold tracking-[0.16em] uppercase text-white whitespace-nowrap"
          >
            Alexander
          </Link>

          <a
            href="mailto:gatodurmiendo1342@gmail.com"
            className="border border-white/25 px-3.5 py-2 text-[10.5px] font-semibold tracking-[0.14em] uppercase text-white transition hover:bg-white hover:text-black whitespace-nowrap"
          >
            Contactar
          </a>
        </div>
      </header>

      {/* Dark Editorial Intro Banner */}
      <section className="relative overflow-hidden bg-[#0A0A0A] text-[#F7F6F2] border-b border-white/10">
        <div className="pointer-events-none film-grain absolute inset-0 opacity-20" />
        <div className="relative mx-auto max-w-7xl px-5 py-16 sm:px-8 md:py-24">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-3xl"
          >
            <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-white/55">
              Archivo comercial · Lima Metropolitana
            </p>
            <h1
              className="mt-4 text-4xl leading-[1.03] font-normal sm:text-5xl md:text-6xl"
              style={{ fontFamily: "var(--font-instrument), Georgia, serif" }}
            >
              10 propuestas web hechas para empresas reales de{" "}
              <em className="italic text-white/80">10 distritos</em>
            </h1>
            <p className="mt-5 max-w-2xl text-[15px] leading-relaxed text-white/70">
              Cada muestra parte de información pública real, hallazgos técnicos verificados en su
              página actual y una dirección visual hecha a medida —pensada como primer paso antes de
              una versión completa con animaciones, integraciones y mayor impacto.
            </p>
          </motion.div>

          <div className="mt-10 grid grid-cols-2 gap-px border border-white/12 bg-white/12 sm:grid-cols-4">
            {[
              { value: "10", label: "Empresas reales" },
              { value: "10", label: "Distritos de Lima" },
              { value: "10", label: "Correos verificados" },
              { value: "10", label: "Muestras funcionales" },
            ].map((stat) => (
              <div key={stat.label} className="bg-[#0E0E0E] px-5 py-4">
                <p
                  className="text-3xl font-normal text-white"
                  style={{ fontFamily: "var(--font-instrument), Georgia, serif" }}
                >
                  {stat.value}
                </p>
                <p className="mt-1 font-mono text-[10px] tracking-[0.14em] uppercase text-white/55">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* District Filter Bar */}
      <section className="border-b border-[#111111]/12 bg-white">
        <div className="mx-auto max-w-7xl px-5 py-4 sm:px-8">
          <div className="flex flex-wrap items-center gap-2">
            {districts.map((district) => {
              const active = selectedDistrict === district;
              return (
                <button
                  key={district}
                  type="button"
                  onClick={() => setSelectedDistrict(district)}
                  className={`relative border px-3 py-1.5 text-[11px] font-medium tracking-[0.08em] uppercase transition whitespace-nowrap ${
                    active
                      ? "border-[#111111] bg-[#111111] text-white"
                      : "border-[#111111]/15 bg-transparent text-[#111111]/72 hover:border-[#111111]/45 hover:text-[#111111]"
                  }`}
                >
                  {district}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Proposals Grid */}
      <main className="mx-auto max-w-7xl px-5 py-12 sm:px-8 md:py-16">
        <motion.div
          layout
          className="grid grid-cols-1 gap-8 md:grid-cols-2"
        >
          <AnimatePresence mode="popLayout">
            {filtered.map((prospect, idx) => (
              <ProposalCard
                key={prospect.id}
                prospect={prospect}
                index={idx}
              />
            ))}
          </AnimatePresence>
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#111111]/12 bg-[#0A0A0A] px-5 py-10 text-[#F7F6F2] sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold tracking-[0.16em] uppercase">
              Alexander — Lince, Lima
            </p>
            <p className="mt-1 text-xs text-white/60">
              Todas las propuestas fueron creadas con fines de presentación comercial directa.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-5 text-xs text-white/75">
            <Link href="/" className="hover:text-white underline underline-offset-4">
              Volver al portafolio
            </Link>
            <a
              href="mailto:gatodurmiendo1342@gmail.com"
              className="hover:text-white underline underline-offset-4"
            >
              gatodurmiendo1342@gmail.com
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
