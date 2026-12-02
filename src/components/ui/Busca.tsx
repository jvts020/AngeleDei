"use client";

import { useEffect, useId, useRef, useState } from "react";
import { combina, normalizar } from "@/lib/busca";

/**
 * Campo de busca de uma listagem. Filtra no próprio DOM os itens
 * [data-busca] do ancestral [data-busca-raiz] (a página continua estática e
 * os cartões seguem como Server Components). Também esconde os grupos
 * [data-busca-grupo] que ficam vazios e os [data-busca-ocultar] enquanto há
 * busca. A consulta fica em ?q= (dá para compartilhar o link).
 *
 * A raiz é achada pelo próprio campo (closest), não por id: o Next mantém
 * páginas anteriores ocultas no DOM, e um id repetido pegaria a errada.
 */
export function Busca({
  rotulo,
  placeholder,
  singular,
  plural,
  className = "",
}: {
  /** Rótulo acessível do campo (ex.: "Buscar orações"). */
  rotulo: string;
  placeholder: string;
  /** Nome do item para a contagem: "oração" / "orações". */
  singular: string;
  plural: string;
  className?: string;
}) {
  const id = useId();
  const campo = useRef<HTMLInputElement>(null);
  const [resultado, setResultado] = useState<{
    consulta: string;
    total: number;
  } | null>(null);

  function aplicar(consulta: string) {
    const raiz = campo.current?.closest<HTMLElement>("[data-busca-raiz]");
    if (!raiz) return;
    const ativa = normalizar(consulta) !== "";

    let total = 0;
    raiz.querySelectorAll<HTMLElement>("[data-busca]").forEach((el) => {
      const aparece = !ativa || combina(el.dataset.busca ?? "", consulta);
      el.hidden = !aparece;
      if (aparece) {
        total++;
        // Resultado aparece na hora, sem esperar a animação de rolagem.
        if (ativa) el.setAttribute("data-visivel", "");
      }
    });
    raiz.querySelectorAll<HTMLElement>("[data-busca-grupo]").forEach((g) => {
      g.hidden = !g.querySelector("[data-busca]:not([hidden])");
      if (!g.hidden && ativa) {
        g.querySelectorAll("[data-revelar]").forEach((el) =>
          el.setAttribute("data-visivel", ""),
        );
      }
    });
    raiz.querySelectorAll<HTMLElement>("[data-busca-ocultar]").forEach((el) => {
      el.hidden = ativa;
    });

    setResultado(ativa ? { consulta: consulta.trim(), total } : null);

    const url = new URL(window.location.href);
    if (ativa) url.searchParams.set("q", consulta.trim());
    else url.searchParams.delete("q");
    window.history.replaceState(window.history.state, "", url);
  }

  function limpar() {
    if (campo.current) campo.current.value = "";
    aplicar("");
    campo.current?.focus();
  }

  // Link com ?q=: preenche o campo e já filtra.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("q");
    if (q && campo.current) {
      campo.current.value = q;
      aplicar(q);
    }
  }, []);

  return (
    <div className={className}>
      <div role="search" className="relative max-w-[440px]">
        <label htmlFor={id} className="sr-only">
          {rotulo}
        </label>
        <svg
          aria-hidden="true"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-texto-suave"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <input
          ref={campo}
          id={id}
          type="search"
          placeholder={placeholder}
          autoComplete="off"
          enterKeyHint="search"
          onChange={(e) => aplicar(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape" && e.currentTarget.value) {
              e.preventDefault();
              limpar();
            } else if (e.key === "Enter") {
              // Fecha o teclado no celular; o filtro já foi aplicado.
              e.currentTarget.blur();
            }
          }}
          className="min-h-11 w-full rounded-full border border-borda bg-superficie py-2 pl-11 pr-4 text-[15px] text-texto transition-colors placeholder:text-texto-suave hover:border-destaque/60 focus:border-destaque"
        />
      </div>

      <div
        role="status"
        aria-live="polite"
        className="text-sm text-texto-suave [&:not(:empty)]:mt-4"
      >
        {resultado &&
          (resultado.total === 0 ? (
            <>
              Nada encontrado para “{resultado.consulta}”.{" "}
              <button
                type="button"
                onClick={limpar}
                className="inline-flex min-h-11 items-center font-semibold text-destaque underline decoration-destaque/40 underline-offset-4 hover:decoration-destaque"
              >
                Limpar busca
              </button>
            </>
          ) : (
            `${resultado.total} ${resultado.total === 1 ? singular : plural} para “${resultado.consulta}”`
          ))}
      </div>
    </div>
  );
}
