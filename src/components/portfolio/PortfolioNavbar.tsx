"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";

export function PortfolioNavbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { label: "Proyectos", href: "/#portafolio" },
    { label: "Propuestas", href: "/propuestas" },
    { label: "Sobre mí", href: "/#sobre-mi" },
    { label: "Proceso", href: "/#proceso" },
  ];

  return (
    <header className="sticky top-0 z-50 w-full bg-black/95 backdrop-blur-md text-white border-b border-white/10">
      <div className="mx-auto flex h-16 sm:h-[70px] max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-10">
        {/* Wordmark */}
        <Link
          href="/"
          className="flex items-center gap-2.5 group focus-visible:outline-1 focus-visible:outline-white"
        >
          <motion.svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
            whileHover={{ scale: 1.08 }}
            transition={{ type: "spring", stiffness: 360, damping: 22 }}
          >
            <path
              d="M4 19L10.5 5H13.5L20 19H17L15.4 15.2H8.6L7 19H4ZM9.7 12.6H14.3L12 7.2L9.7 12.6Z"
              fill="currentColor"
            />
          </motion.svg>
          <span className="text-[13px] font-semibold tracking-[0.22em] uppercase">
            Alexander
          </span>
        </Link>

        {/* Center nav links (desktop) */}
        <nav aria-label="Navegación principal" className="hidden md:flex items-center gap-8">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="group relative py-1 text-[11px] font-semibold tracking-[0.14em] uppercase text-white/80 transition hover:text-white"
            >
              {item.label}
              <span className="absolute left-0 bottom-0 h-px w-0 bg-white transition-all duration-300 group-hover:w-full" />
            </Link>
          ))}
        </nav>

        {/* Right actions */}
        <div className="flex items-center gap-4">
          <a
            href="https://github.com/Alexander19l"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-block text-[11px] font-semibold tracking-[0.14em] uppercase text-white/75 transition hover:text-white"
          >
            GitHub
          </a>
          <Link
            href="/#contacto"
            className="bg-white px-4 sm:px-5 py-2.5 text-[11px] font-bold tracking-[0.14em] uppercase text-black transition hover:bg-[#E7E4DC] active:scale-[0.98]"
          >
            Contactar
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden p-1.5 text-white/90 hover:text-white transition"
            aria-label={mobileOpen ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Animated mobile menu drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            aria-label="Menú móvil"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="md:hidden overflow-hidden border-t border-white/15 bg-black"
          >
            <div className="px-5 py-5 space-y-4">
              {navItems.map((item, idx) => (
                <motion.div
                  key={item.href}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05, duration: 0.25 }}
                >
                  <Link
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="block text-xs font-semibold tracking-[0.16em] uppercase text-white/85 hover:text-white py-1.5"
                  >
                    {item.label}
                  </Link>
                </motion.div>
              ))}
              <div className="border-t border-white/15 pt-4 flex items-center gap-6">
                <a
                  href="https://github.com/Alexander19l"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-mono uppercase text-white/70 hover:text-white"
                >
                  GitHub ↗
                </a>
                <a
                  href="https://www.instagram.com/alexander_19lk/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-mono uppercase text-white/70 hover:text-white"
                >
                  Instagram ↗
                </a>
              </div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
