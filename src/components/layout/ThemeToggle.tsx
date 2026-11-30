"use client";

import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";

const noop = () => () => {};

// true só no cliente, após hidratar: o tema real não é conhecido no servidor.
function useMontado() {
  return useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
}

export function ThemeToggle({ className = "" }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  const montado = useMontado();

  // Reserva o espaço para o layout não pular antes de montar.
  if (!montado) {
    return (
      <span aria-hidden="true" className={`block h-11 w-11 ${className}`} />
    );
  }

  const escuro = resolvedTheme === "dark";

  return (
    <button
      type="button"
      onClick={() => setTheme(escuro ? "light" : "dark")}
      aria-label={escuro ? "Ativar tema claro" : "Ativar tema escuro"}
      // Ícone gira de leve no hover/foco (sol 45°, lua -15°).
      className={`group flex h-11 w-11 items-center justify-center rounded-full text-titulo transition duration-200 hover:bg-titulo/5 hover:text-destaque active:scale-95 [&>svg]:transition-transform [&>svg]:duration-500 [&>svg]:ease-out ${
        escuro
          ? "motion-safe:hover:[&>svg]:rotate-45 motion-safe:focus-visible:[&>svg]:rotate-45"
          : "motion-safe:hover:[&>svg]:-rotate-[15deg] motion-safe:focus-visible:[&>svg]:-rotate-[15deg]"
      } ${className}`}
    >
      {escuro ? (
        <svg
          aria-hidden="true"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        >
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </svg>
      ) : (
        <svg
          aria-hidden="true"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />
        </svg>
      )}
    </button>
  );
}
