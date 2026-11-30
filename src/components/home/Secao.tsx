import Link from "next/link";
import type { ReactNode } from "react";

// Peças comuns das seções da home: container de 1240px, cabeçalho
// (eyebrow + título) e link "Ver todas →".

export const CONTAINER = "mx-auto max-w-[1240px] px-5 md:px-8";
export const ESPACO_SECAO = "py-[72px] md:py-28";

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="text-[11px] font-semibold uppercase tracking-[2.5px] text-destaque md:text-[13px] md:tracking-[3px]">
      {children}
    </p>
  );
}

export function TituloSecao({
  id,
  children,
}: {
  id: string;
  children: ReactNode;
}) {
  return (
    <h2
      id={id}
      className="mt-2 font-serif text-[30px] font-semibold leading-tight text-titulo md:text-5xl"
    >
      {children}
    </h2>
  );
}

export function LinkSeta({
  href,
  children,
  className = "",
}: {
  href: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={`group inline-flex min-h-11 items-center gap-1.5 text-[15px] font-semibold text-titulo transition-colors hover:text-destaque ${className}`}
    >
      {children}
      <span
        aria-hidden="true"
        className="transition-transform duration-200 motion-safe:group-hover:translate-x-1"
      >
        →
      </span>
    </Link>
  );
}

/** Cruz de traço, usada em placeholders de imagem. */
export function Cruz({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinecap="round"
      className={className}
    >
      <path d="M12 3v18M6.5 8.5h11" />
    </svg>
  );
}
