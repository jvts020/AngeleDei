"use client";

import Link from "@/components/ui/Link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Container } from "@/components/ui/Container";
import { topoSeMesmaPagina } from "@/lib/rolar-topo";
import { IconeAsas } from "./IconeAsas";
import { ThemeToggle } from "./ThemeToggle";
import { useScrollHeader } from "./useScrollHeader";

const LINKS = [
  { href: "/", label: "Início" },
  { href: "/historias", label: "Histórias" },
  { href: "/catequese", label: "Catequese" },
  { href: "/coros", label: "Os nove coros" },
  { href: "/oracoes", label: "Orações" },
  { href: "/calendario", label: "Calendário" },
  { href: "/perguntas", label: "Perguntas" },
  // No desktop aparece só "Quaresma" (para caber numa linha a partir de 1024px).
  {
    href: "/quaresma-de-sao-miguel",
    label: "Quaresma de São Miguel",
    curto: "Quaresma",
  },
];

function isAtivo(pathname: string, href: string) {
  // Início só fica ativo na própria home.
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Header() {
  const pathname = usePathname();
  const [aberto, setAberto] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const { compacto, oculto } = useScrollHeader(headerRef, aberto);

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
    // Altura reservada (76px + 1px de borda) no próprio <header> sticky: a
    // barra interna encolhe para 60px ao compactar sem empurrar o conteúdo.
    // A sobra fica sem pointer-events para não bloquear cliques embaixo.
    <header
      ref={headerRef}
      className={`pointer-events-none sticky top-0 z-50 h-[77px] transition-transform duration-200 ease-out motion-reduce:transition-none ${
        oculto ? "-translate-y-full" : "translate-y-0"
      }`}
    >
      <div
        className={`pointer-events-auto relative border-b border-borda text-titulo transition-colors duration-200 motion-reduce:transition-none ${
          compacto ? "bg-fundo/85 backdrop-blur-md" : "bg-fundo"
        }`}
      >
        <Container
          className={`flex items-center justify-between gap-4 ${compacto ? "py-2" : "py-4"}`}
        >
          <Link
            href="/"
            onClick={(e) => topoSeMesmaPagina(e, "/")}
            className="group flex min-h-11 items-center text-titulo"
          >
            {/* Logo levemente menor no modo compacto (só transform). */}
            <span
              className={`flex origin-left items-center gap-3 transition-transform duration-200 motion-reduce:transition-none ${
                compacto ? "scale-[0.88]" : "scale-100"
              }`}
            >
              <IconeAsas className="hidden text-dourado transition-transform duration-500 ease-out motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:scale-110 motion-safe:group-focus-visible:-translate-y-0.5 motion-safe:group-focus-visible:scale-110 lg:block" />
              <span className="font-serif text-[22px] font-semibold lg:text-[26px] lg:tracking-[0.5px]">
                AngeleDei
              </span>
            </span>
          </Link>

          <div className="hidden items-center gap-4 lg:flex">
            <nav aria-label="Principal">
              <ul className="flex flex-wrap gap-5 text-[15px] xl:gap-7">
                {LINKS.map((link) => {
                  const { href, label } = link;
                  const curto = "curto" in link ? link.curto : undefined;
                  const ativo = isAtivo(pathname, href);
                  return (
                    <li key={href}>
                      <Link
                        href={href}
                        aria-current={ativo ? "page" : undefined}
                        onClick={(e) => topoSeMesmaPagina(e, href)}
                        // Sublinhado que cresce da esquerda (scaleX) no hover/foco.
                        className={`relative inline-flex min-h-11 items-center transition-colors duration-200 after:absolute after:inset-x-0 after:bottom-2 after:h-px after:origin-left after:bg-destaque after:transition-transform after:duration-300 after:ease-out hover:text-destaque hover:after:scale-x-100 focus-visible:after:scale-x-100 ${
                          ativo
                            ? "text-destaque after:scale-x-100"
                            : "text-texto after:scale-x-0"
                        }`}
                      >
                        {curto ? (
                          <>
                            {curto}
                            {/* Leitor de tela ouve o nome completo. */}
                            <span className="sr-only">
                              {label.slice(curto.length)}
                            </span>
                          </>
                        ) : (
                          label
                        )}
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
                        onClick={(e) => {
                          setAberto(false);
                          topoSeMesmaPagina(e, href);
                        }}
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
        {/* Espaço para a barra de progresso de leitura (BarraLeitura). */}
        <div
          id="barra-leitura-slot"
          className="pointer-events-none absolute inset-x-0 top-full"
        />
      </div>
    </header>
  );
}
