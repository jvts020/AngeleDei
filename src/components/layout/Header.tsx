"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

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
    <header className="sticky top-0 z-40 border-b border-borda bg-marfim/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 md:px-6">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center gap-2 font-serif text-2xl font-semibold tracking-wide text-noite"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="h-6 w-6 text-dourado"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <ellipse cx="12" cy="5" rx="5" ry="1.8" />
            <path d="M12 9v12M8.5 13h7" />
          </svg>
          AngeleDei
        </Link>

        <nav aria-label="Principal" className="hidden md:block">
          <ul className="flex items-center gap-1">
            {LINKS.map(({ href, label }) => {
              const ativo = isAtivo(pathname, href);
              return (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={ativo ? "page" : undefined}
                    className={`inline-flex min-h-11 items-center rounded-full px-3 text-sm font-medium transition-colors hover:text-dourado-texto ${
                      ativo ? "text-dourado-texto" : "text-texto-suave"
                    }`}
                  >
                    {label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <button
          type="button"
          className="inline-flex h-11 w-11 items-center justify-center rounded-full text-noite transition-colors hover:bg-areia md:hidden"
          aria-label={aberto ? "Fechar menu" : "Abrir menu"}
          aria-expanded={aberto}
          aria-controls="menu-mobile"
          onClick={() => setAberto((v) => !v)}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="h-6 w-6"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          >
            {aberto ? (
              <path d="M6 6l12 12M18 6L6 18" />
            ) : (
              <path d="M4 7h16M4 12h16M4 17h16" />
            )}
          </svg>
        </button>
      </div>

      <nav
        id="menu-mobile"
        aria-label="Principal (celular)"
        hidden={!aberto}
        className="border-t border-borda bg-marfim md:hidden"
      >
        <ul className="mx-auto flex max-w-6xl flex-col px-4 py-2">
          {LINKS.map(({ href, label }) => {
            const ativo = isAtivo(pathname, href);
            return (
              <li key={href} className="border-b border-borda/60 last:border-0">
                <Link
                  href={href}
                  aria-current={ativo ? "page" : undefined}
                  onClick={() => setAberto(false)}
                  className={`flex min-h-11 items-center text-base font-medium ${
                    ativo ? "text-dourado-texto" : "text-texto"
                  }`}
                >
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
}
