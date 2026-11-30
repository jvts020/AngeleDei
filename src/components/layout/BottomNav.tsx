"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode, SVGProps } from "react";

const ICONE: SVGProps<SVGSVGElement> = {
  className: "h-6 w-6",
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
};

const ITENS: { href: string; label: string; icone: ReactNode }[] = [
  {
    href: "/",
    label: "Início",
    icone: (
      <svg {...ICONE}>
        <path d="M4 10.5L12 4l8 6.5V20a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1z" />
      </svg>
    ),
  },
  {
    href: "/historias",
    label: "Histórias",
    icone: (
      <svg {...ICONE}>
        <path d="M12 6.5C10 5 7 4.5 4 5v13.5c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V5c-3-.5-6 0-8 1.5z" />
        <path d="M12 6.5V20" />
      </svg>
    ),
  },
  {
    href: "/catequese",
    label: "Catequese",
    icone: (
      <svg {...ICONE}>
        <path d="M12 3v18M7 8h10" />
      </svg>
    ),
  },
  {
    href: "/oracoes",
    label: "Orações",
    icone: (
      <svg {...ICONE}>
        <path d="M12 3c-1.2 1.4-1.8 2.8-1.8 4 0 1 .8 1.8 1.8 1.8s1.8-.8 1.8-1.8c0-1.2-.6-2.6-1.8-4z" />
        <path d="M9.5 11.5h5V21h-5z" />
      </svg>
    ),
  },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Atalhos"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-borda bg-marfim/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
    >
      <ul className="grid h-16 grid-cols-4">
        {ITENS.map(({ href, label, icone }) => {
          const ativo =
            href === "/"
              ? pathname === "/"
              : pathname === href || pathname.startsWith(`${href}/`);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={ativo ? "page" : undefined}
                className={`flex h-full flex-col items-center justify-center gap-1 text-xs font-medium transition-colors ${
                  ativo ? "text-dourado-texto" : "text-texto-suave"
                }`}
              >
                {icone}
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
