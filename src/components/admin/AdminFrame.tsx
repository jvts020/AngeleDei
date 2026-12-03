"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

const ITENS = [
  { href: "/admin", label: "Painel" },
  { href: "/admin/imagens", label: "Imagens" },
  { href: "/admin/santos", label: "Santos" },
  { href: "/admin/historias", label: "Histórias" },
  { href: "/admin/catequeses", label: "Catequeses" },
  { href: "/admin/coros", label: "Coros" },
  { href: "/admin/oracoes", label: "Orações" },
  { href: "/admin/festas", label: "Festas" },
  { href: "/admin/perguntas", label: "Perguntas" },
  { href: "/admin/inscritos", label: "Inscritos" },
];

function isAtivo(pathname: string, href: string) {
  return href === "/admin"
    ? pathname === "/admin"
    : pathname === href || pathname.startsWith(`${href}/`);
}

function Navegacao({ aoNavegar }: { aoNavegar?: () => void }) {
  const pathname = usePathname();
  return (
    <ul className="flex flex-col gap-0.5">
      {ITENS.map(({ href, label }) => {
        const ativo = isAtivo(pathname, href);
        return (
          <li key={href}>
            <Link
              href={href}
              onClick={aoNavegar}
              aria-current={ativo ? "page" : undefined}
              className={`flex min-h-11 items-center rounded-lg px-3 text-[15px] transition-colors ${
                ativo
                  ? "bg-superficie-alt font-semibold text-titulo"
                  : "text-texto-suave hover:bg-superficie-alt hover:text-titulo"
              }`}
            >
              {label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

// Moldura do admin: barra lateral no desktop, menu recolhível no celular.
// `usuario` (nome, tema, Sair) vem renderizado do servidor.
export function AdminFrame({
  usuario,
  children,
}: {
  usuario: ReactNode;
  children: ReactNode;
}) {
  const [aberto, setAberto] = useState(false);

  useEffect(() => {
    if (!aberto) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAberto(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [aberto]);

  return (
    <div className="flex min-h-full flex-1 bg-fundo text-texto">
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-borda bg-superficie px-3 py-5 lg:flex">
        <Link
          href="/admin"
          className="mb-6 flex min-h-11 items-center px-3 font-serif text-xl font-semibold text-titulo"
        >
          AngeleDei{" "}
          <span className="ml-2 text-sm font-sans font-medium text-texto-suave">
            admin
          </span>
        </Link>
        <nav aria-label="Administração">
          <Navegacao />
        </nav>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="border-b border-borda bg-superficie">
          <div className="flex h-16 items-center justify-between gap-3 px-4 md:px-8">
            <div className="flex items-center gap-2 lg:hidden">
              <button
                type="button"
                aria-label={aberto ? "Fechar menu" : "Abrir menu"}
                aria-expanded={aberto}
                aria-controls="admin-menu"
                onClick={() => setAberto((v) => !v)}
                className="flex h-11 w-11 items-center justify-center rounded-full text-titulo hover:bg-superficie-alt"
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
              <span className="font-serif text-lg font-semibold text-titulo">
                Admin
              </span>
            </div>
            <div className="ml-auto flex items-center gap-1 md:gap-2">
              {usuario}
            </div>
          </div>
          <nav
            id="admin-menu"
            aria-label="Administração (celular)"
            hidden={!aberto}
            className="border-t border-borda px-3 py-2 lg:hidden"
          >
            <Navegacao aoNavegar={() => setAberto(false)} />
          </nav>
        </header>

        <main id="conteudo" className="flex-1 px-4 py-6 md:px-8 md:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
