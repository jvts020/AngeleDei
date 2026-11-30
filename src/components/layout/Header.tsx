"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Container } from "@/components/ui/Container";
import { ThemeToggle } from "./ThemeToggle";

const LINKS = [
  { href: "/historias", label: "Histórias" },
  { href: "/catequese", label: "Catequese" },
  { href: "/coros", label: "Os nove coros" },
  { href: "/oracoes", label: "Orações" },
  { href: "/calendario", label: "Calendário" },
  { href: "/sobre", label: "Sobre" },
];

function isAtivo(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Header() {
  const pathname = usePathname();
  const [aberto, setAberto] = useState(false);

  // Fecha o menu com a tecla Esc.
  useEffect(() => {
    if (!aberto) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAberto(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [aberto]);

  return (
    <header className="border-b border-borda bg-fundo text-titulo">
      <Container className="flex items-center justify-between gap-4 py-3 lg:py-[18px]">
        <Link
          href="/"
          className="group flex min-h-11 items-center gap-3 text-titulo"
        >
          <svg
            aria-hidden="true"
            width="34"
            height="34"
            viewBox="0 0 34 34"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            className="hidden text-dourado transition-transform duration-500 ease-out motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:scale-110 motion-safe:group-focus-visible:-translate-y-0.5 motion-safe:group-focus-visible:scale-110 lg:block"
          >
            <path d="M17 4v26M10 11h14" />
            <path d="M17 11c-6-6-13-5-15 1 5-1 9 1 15 6M17 11c6-6 13-5 15 1-5-1-9 1-15 6" />
          </svg>
          <span className="font-serif text-[22px] font-semibold lg:text-[26px] lg:tracking-[0.5px]">
            AngeleDei
          </span>
        </Link>

        <div className="hidden items-center gap-4 lg:flex">
          <nav aria-label="Principal">
            <ul className="flex flex-wrap gap-7 text-[15px]">
              {LINKS.map(({ href, label }) => {
                const ativo = isAtivo(pathname, href);
                return (
                  <li key={href}>
                    <Link
                      href={href}
                      aria-current={ativo ? "page" : undefined}
                      // Sublinhado que cresce da esquerda (scaleX) no hover/foco.
                      className={`relative inline-flex min-h-11 items-center transition-colors duration-200 after:absolute after:inset-x-0 after:bottom-2 after:h-px after:origin-left after:bg-destaque after:transition-transform after:duration-300 after:ease-out hover:text-destaque hover:after:scale-x-100 focus-visible:after:scale-x-100 ${
                        ativo
                          ? "text-destaque after:scale-x-100"
                          : "text-texto after:scale-x-0"
                      }`}
                    >
                      {label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
          <ThemeToggle />
        </div>

        <button
          type="button"
          className="flex h-11 w-11 items-center justify-center rounded-full text-titulo transition duration-200 hover:bg-titulo/5 active:scale-95 lg:hidden"
          aria-label={aberto ? "Fechar menu" : "Abrir menu"}
          aria-expanded={aberto}
          aria-controls="menu-mobile"
          onClick={() => setAberto((v) => !v)}
        >
          <svg
            aria-hidden="true"
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            {aberto ? (
              <path d="M6 6l12 12M18 6L6 18" />
            ) : (
              <path d="M4 7h16M4 12h16M4 17h16" />
            )}
          </svg>
        </button>
      </Container>

      <div
        id="menu-mobile"
        hidden={!aberto}
        className="border-t border-borda lg:hidden"
      >
        <Container>
          <nav aria-label="Principal (celular)">
            <ul className="flex flex-col py-2">
              {LINKS.map(({ href, label }) => {
                const ativo = isAtivo(pathname, href);
                return (
                  <li key={href} className="border-b border-borda">
                    <Link
                      href={href}
                      aria-current={ativo ? "page" : undefined}
                      onClick={() => setAberto(false)}
                      className={`flex min-h-11 items-center text-[15px] transition duration-200 hover:text-destaque motion-safe:hover:translate-x-1 motion-safe:focus-visible:translate-x-1 ${
                        ativo ? "text-destaque" : "text-texto"
                      }`}
                    >
                      {label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
          <div className="flex items-center justify-between pb-2">
            <span className="text-[15px] text-texto-suave">Tema</span>
            <ThemeToggle />
          </div>
        </Container>
      </div>
    </header>
  );
}
