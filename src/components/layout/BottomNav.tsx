"use client";

import Link from "@/components/ui/Link";
import { usePathname } from "next/navigation";
import { topoSeMesmaPagina } from "@/lib/rolar-topo";

const ITENS = [
  { href: "/", label: "Início" },
  { href: "/historias", label: "Histórias" },
  { href: "/catequese", label: "Catequese" },
  { href: "/oracoes", label: "Orações" },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Atalhos"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-borda bg-superficie pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className="grid grid-cols-4 text-center text-[11px]">
        {ITENS.map(({ href, label }) => {
          const ativo =
            href === "/"
              ? pathname === "/"
              : pathname === href || pathname.startsWith(`${href}/`);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={ativo ? "page" : undefined}
                onClick={(e) => topoSeMesmaPagina(e, href)}
                className={`flex min-h-11 items-center justify-center py-3 transition duration-150 hover:text-titulo active:scale-95 ${
                  ativo ? "font-semibold text-titulo" : "text-texto-suave"
                }`}
              >
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
