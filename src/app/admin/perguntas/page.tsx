import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { BOTAO_PRIMARIO } from "@/components/admin/estilos";
import { moverPergunta } from "@/lib/acoes/perguntas";
import { listarPerguntas } from "@/lib/admin/perguntas";
import { CATEGORIAS_PERGUNTA, SECAO_PERGUNTA } from "@/lib/perguntas-regras";
import { lerSessao } from "@/lib/auth/sessao";

export const metadata: Metadata = { title: "Perguntas" };

const AVISOS: Record<string, string> = {
  salva: "Pergunta salva.",
  excluida: "Pergunta excluída.",
  "erro-ordem": "Não foi possível reordenar. Tente de novo.",
};

const SETA = { subir: "M6 15l6-6 6 6", descer: "M6 9l6 6 6-6" };

function texto(v: string | string[] | undefined) {
  return (Array.isArray(v) ? v[0] : v) ?? "";
}

export default function PerguntasAdminPage({
  searchParams,
}: PageProps<"/admin/perguntas">) {
  return (
    <div className="mx-auto max-w-[900px]">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-titulo">
            Perguntas
          </h1>
          <p className="mt-1 text-sm text-texto-suave">
            Por categoria, na ordem em que aparecem em /perguntas. A home mostra
            as de número 01, 02, 06 e 07.
          </p>
        </div>
        <Link href="/admin/perguntas/nova" className={BOTAO_PRIMARIO}>
          Nova pergunta
        </Link>
      </div>
      <Suspense
        fallback={<p className="mt-8 text-sm text-texto-suave">Carregando…</p>}
      >
        <Lista searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Lista({
  searchParams,
}: {
  searchParams: PageProps<"/admin/perguntas">["searchParams"];
}) {
  if ((await lerSessao()).estado !== "ok") return null;
  const aviso = AVISOS[texto((await searchParams).aviso)];
  const perguntas = await listarPerguntas();
  const grupos = CATEGORIAS_PERGUNTA.map((c) => ({
    categoria: c,
    itens: perguntas
      .map((p, i) => ({ p, numero: i + 1 }))
      .filter(({ p }) => p.categoria === c),
  })).filter((g) => g.itens.length > 0);

  return (
    <>
      {aviso && (
        <p
          role="status"
          className="mt-6 rounded-lg border border-borda bg-superficie-alt px-4 py-3 text-sm font-medium text-texto"
        >
          {aviso}
        </p>
      )}
      <p className="mt-6 text-sm text-texto-suave">
        {perguntas.length === 0
          ? "Nenhuma pergunta ainda."
          : `${perguntas.length} ${perguntas.length === 1 ? "pergunta" : "perguntas"}`}
      </p>
      {grupos.map((g) => (
        <section key={g.categoria} className="mt-8">
          <h2 className="font-serif text-2xl font-semibold text-titulo">
            {SECAO_PERGUNTA[g.categoria]}
          </h2>
          <ol className="mt-3 flex flex-col gap-2">
            {g.itens.map(({ p, numero }, k) => (
              <li
                key={p.id}
                className="flex items-center gap-3 rounded-xl border border-borda bg-superficie p-3 pl-4"
              >
                <span className="min-w-8 font-serif text-2xl text-destaque tabular-nums">
                  {String(numero).padStart(2, "0")}
                </span>
                <Link
                  href={`/admin/perguntas/${p.id}`}
                  className="min-w-0 flex-1 font-semibold text-titulo hover:text-destaque"
                >
                  <span className="block truncate">{p.pergunta}</span>
                  <span className="block truncate font-mono text-xs font-normal text-texto-suave">
                    /perguntas/{p.slug}
                  </span>
                </Link>
                {p.status === "publicado" ? (
                  <span className="hidden rounded-full border border-destaque px-2.5 py-0.5 text-xs font-semibold text-destaque sm:inline-flex">
                    Publicado
                  </span>
                ) : (
                  <span className="hidden rounded-full bg-superficie-alt px-2.5 py-0.5 text-xs font-semibold text-texto-suave sm:inline-flex">
                    Rascunho
                  </span>
                )}
                <div className="flex shrink-0 gap-1">
                  {(["subir", "descer"] as const).map((direcao) => {
                    // Sobe/desce só dentro da categoria.
                    const bloqueado =
                      direcao === "subir" ? k === 0 : k === g.itens.length - 1;
                    return (
                      <form
                        key={direcao}
                        action={moverPergunta.bind(null, p.id, direcao)}
                      >
                        <button
                          type="submit"
                          disabled={bloqueado}
                          aria-label={`${direcao === "subir" ? "Subir" : "Descer"} “${p.pergunta}”`}
                          className="flex h-11 w-11 items-center justify-center rounded-full border border-borda text-titulo transition-colors hover:border-destaque hover:text-destaque disabled:pointer-events-none disabled:opacity-30"
                        >
                          <svg
                            aria-hidden="true"
                            width="18"
                            height="18"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d={SETA[direcao]} />
                          </svg>
                        </button>
                      </form>
                    );
                  })}
                </div>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </>
  );
}
