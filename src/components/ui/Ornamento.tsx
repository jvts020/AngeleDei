import type { HTMLAttributes } from "react";

/**
 * Ornamento de missal: fio dourado + cruz de traço + fio dourado.
 * Decorativo (aria-hidden). Aceita atributos de revelar nos fios.
 */
export function Ornamento({
  className = "",
  fio = {},
}: {
  className?: string;
  /** Atributos extras dos fios (ex.: REVELAR_LINHA + atraso). */
  fio?: HTMLAttributes<HTMLSpanElement> & Record<string, unknown>;
}) {
  return (
    <div
      aria-hidden="true"
      className={`flex items-center justify-center gap-3 text-dourado ${className}`}
    >
      <span {...fio} className="h-px w-12 bg-dourado" />
      <svg
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      >
        <path d="M8 1.5v13M4 5.5h8" />
      </svg>
      <span {...fio} className="h-px w-12 bg-dourado" />
    </div>
  );
}
