import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { BOTAO_PRIMARIO } from "@/components/admin/estilos";
import { moverOracao } from "@/lib/acoes/oracoes";
import { listarOracoes } from "@/lib/admin/oracoes-festas";
import { INFO_CATEGORIA } from "@/lib/oracoes-regras";
import { lerSessao } from "@/lib/auth/sessao";

export const metadata: Metadata = { title: "Orações" };

const AVISOS: Record<string, string> = {
  salva: "Oração salva.",
  excluida: "Oração excluída.",
  "erro-ordem": "Não foi possível reordenar. Tente de novo.",
};

const SETA = { subir: "M6 15l6-6 6 6", descer: "M6 9l6 6 6-6" };

function texto(v: string | string[] | undefined) {
  return (Array.isArray(v) ? v[0] : v) ?? "";
}

export default function OracoesAdminPage({
  searchParams,
}: PageProps<"/admin/oracoes">) {
  return (
    <div className="mx-auto max-w-[900px]">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-titulo">
            Orações
          </h1>
          <p className="mt-1 text-sm text-texto-suave">
            Na ordem em que aparecem em /oracoes e na rotação da oração do dia.
          </p>
        </div>
        <Link href="/admin/oracoes/nova" className={BOTAO_PRIMARIO}>
          Nova oração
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
  searchParams: PageProps<"/admin/oracoes">["searchParams"];
}) {
  if ((await lerSessao()).estado !== "ok") return null;
  const aviso = AVISOS[texto((await searchParams).aviso)];
  const oracoes = await listarOracoes();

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
        {oracoes.length === 0
          ? "Nenhuma oração ainda."
          : `${oracoes.length} ${oracoes.length === 1 ? "oração" : "orações"}`}
      </p>
      <ol className="mt-3 flex flex-col gap-2">
        {oracoes.map((o, i) => (
          <li
            key={o.id}
            className="flex items-center gap-3 rounded-xl border border-borda bg-superficie p-3 pl-4"
          >
            <span className="min-w-8 font-serif text-2xl text-destaque tabular-nums">
              {String(i + 1).padStart(2, "0")}
            </span>
            <Link
              href={`/admin/oracoes/${o.id}`}
              className="min-w-0 flex-1 font-semibold text-titulo hover:text-destaque"
            >
              <span className="block truncate">{o.titulo}</span>
              <span className="block truncate text-xs font-normal text-texto-suave">
                {o.categoria
                  ? INFO_CATEGORIA[o.categoria].rotulo
                  : "Sem categoria"}{" "}
                · {o.origem ?? "Sem origem"} ·{" "}
                <span className="font-mono">/oracoes/{o.slug}</span>
              </span>
            </Link>
            {o.status === "publicado" ? (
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
                const bloqueado =
                  direcao === "subir" ? i === 0 : i === oracoes.length - 1;
                return (
                  <form
                    key={direcao}
                    action={moverOracao.bind(null, o.id, direcao)}
                  >
                    <button
                      type="submit"
                      disabled={bloqueado}
                      aria-label={`${direcao === "subir" ? "Subir" : "Descer"} “${o.titulo}”`}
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
    </>
  );
}
