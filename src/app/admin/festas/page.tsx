import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { BOTAO_PRIMARIO } from "@/components/admin/estilos";
import { listarFestas } from "@/lib/admin/oracoes-festas";
import { lerSessao } from "@/lib/auth/sessao";
import { dataCurta, dataPorExtenso } from "@/lib/dados/tempo";
import { ROTULO_TIPO } from "@/lib/festas-regras";

export const metadata: Metadata = { title: "Festas" };

const AVISOS: Record<string, string> = {
  salva: "Festa salva.",
  excluida: "Festa excluída.",
};

function texto(v: string | string[] | undefined) {
  return (Array.isArray(v) ? v[0] : v) ?? "";
}

export default function FestasAdminPage({
  searchParams,
}: PageProps<"/admin/festas">) {
  return (
    <div className="mx-auto max-w-[900px]">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-titulo">
            Festas
          </h1>
          <p className="mt-1 text-sm text-texto-suave">
            Festas, santos e devoções do calendário “O ano com os anjos”.
          </p>
        </div>
        <Link href="/admin/festas/nova" className={BOTAO_PRIMARIO}>
          Nova festa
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
  searchParams: PageProps<"/admin/festas">["searchParams"];
}) {
  if ((await lerSessao()).estado !== "ok") return null;
  const aviso = AVISOS[texto((await searchParams).aviso)];
  const festas = await listarFestas();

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
        {festas.length === 0
          ? "Nenhuma festa ainda."
          : `${festas.length} ${festas.length === 1 ? "festa" : "festas"}`}
      </p>
      <ul className="mt-3 flex flex-col gap-2">
        {festas.map((f) => (
          <li key={f.id}>
            <Link
              href={`/admin/festas/${f.id}`}
              className="flex flex-col gap-1 rounded-xl border border-borda bg-superficie px-4 py-3 transition-colors hover:border-destaque sm:flex-row sm:items-baseline sm:gap-6"
            >
              <span className="font-serif text-xl font-semibold text-destaque sm:w-44 sm:shrink-0">
                {f.dia_fim && f.mes_fim
                  ? `${dataCurta(f.dia, f.mes)} – ${dataCurta(f.dia_fim, f.mes_fim)}`
                  : dataPorExtenso(f.dia, f.mes)}
              </span>
              <span className="min-w-0">
                <span className="block text-xs text-texto-suave">
                  <span className="font-semibold uppercase tracking-[1.5px]">
                    {ROTULO_TIPO[f.tipo]?.um}
                  </span>
                  {f.link && <span className="font-mono"> · {f.link}</span>}
                </span>
                <span className="block font-semibold text-titulo">
                  {f.titulo}
                </span>
                {f.descricao && (
                  <span className="block truncate text-sm text-texto-suave">
                    {f.descricao}
                  </span>
                )}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
