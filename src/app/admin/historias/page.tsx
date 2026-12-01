import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import {
  BOTAO_PRIMARIO,
  BOTAO_SECUNDARIO,
  CAMPO,
} from "@/components/admin/estilos";
import { listarHistorias, type HistoriaLinha } from "@/lib/admin/historias";
import { lerSessao } from "@/lib/auth/sessao";

export const metadata: Metadata = { title: "Histórias" };

const AVISOS: Record<string, string> = { excluida: "História excluída." };

const data = (iso: string | null) =>
  iso
    ? new Intl.DateTimeFormat("pt-BR", {
        dateStyle: "short",
        timeZone: "America/Sao_Paulo",
      }).format(new Date(iso))
    : "—";

function texto(v: string | string[] | undefined) {
  return (Array.isArray(v) ? v[0] : v) ?? "";
}

function Badge({ status }: { status: HistoriaLinha["status"] }) {
  return status === "publicado" ? (
    <span className="inline-flex rounded-full border border-destaque px-2.5 py-0.5 text-xs font-semibold text-destaque">
      Publicado
    </span>
  ) : (
    <span className="inline-flex rounded-full bg-superficie-alt px-2.5 py-0.5 text-xs font-semibold text-texto-suave">
      Rascunho
    </span>
  );
}

export default function HistoriasPage({
  searchParams,
}: PageProps<"/admin/historias">) {
  return (
    <div className="mx-auto max-w-[1100px]">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-titulo">
            Histórias
          </h1>
          <p className="mt-1 text-sm text-texto-suave">
            Os santos e seus anjos da guarda, com fontes.
          </p>
        </div>
        <Link href="/admin/historias/nova" className={BOTAO_PRIMARIO}>
          Nova história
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
  searchParams: PageProps<"/admin/historias">["searchParams"];
}) {
  if ((await lerSessao()).estado !== "ok") return null;

  const params = await searchParams;
  const q = texto(params.q).trim();
  const status = ["rascunho", "publicado"].includes(texto(params.status))
    ? texto(params.status)
    : "";
  const aviso = AVISOS[texto(params.aviso)];
  const historias = await listarHistorias({ q, status });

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

      <form
        role="search"
        aria-label="Filtrar histórias"
        className="mt-6 flex flex-wrap items-end gap-3"
      >
        <div className="flex flex-col gap-1">
          <label
            htmlFor="filtro-status"
            className="text-xs font-semibold text-texto"
          >
            Status
          </label>
          <select
            id="filtro-status"
            name="status"
            defaultValue={status}
            className={`${CAMPO} h-11 w-auto text-sm`}
          >
            <option value="">Todos</option>
            <option value="publicado">Publicado</option>
            <option value="rascunho">Rascunho</option>
          </select>
        </div>
        <div className="flex min-w-[220px] flex-1 flex-col gap-1">
          <label
            htmlFor="busca-historia"
            className="text-xs font-semibold text-texto"
          >
            Buscar por título
          </label>
          <input
            id="busca-historia"
            name="q"
            type="search"
            defaultValue={q}
            className={`${CAMPO} h-11 text-sm`}
          />
        </div>
        <button type="submit" className={BOTAO_SECUNDARIO}>
          Filtrar
        </button>
        {(q || status) && (
          <Link
            href="/admin/historias"
            className="inline-flex min-h-11 items-center px-2 text-sm text-texto-suave hover:text-destaque"
          >
            Limpar
          </Link>
        )}
      </form>

      <p className="mt-4 text-sm text-texto-suave">
        {historias.length === 0
          ? "Nenhuma história encontrada."
          : `${historias.length} ${historias.length === 1 ? "história" : "histórias"}`}
      </p>

      {historias.length > 0 && (
        <>
          <div className="mt-3 hidden overflow-hidden rounded-xl border border-borda bg-superficie md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-borda bg-superficie-alt text-xs uppercase tracking-[1px] text-texto-suave">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Título
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Santo
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Status
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Publicada
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Atualizada
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-borda">
                {historias.map((h) => (
                  <tr
                    key={h.id}
                    className="transition-colors hover:bg-superficie-alt/60"
                  >
                    <td className="px-4 py-3">
                      <Link
                        href={`/admin/historias/${h.id}`}
                        className="font-semibold text-titulo hover:text-destaque"
                      >
                        {h.titulo}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-texto">
                      {h.santo?.nome ?? "—"}
                    </td>
                    <td className="px-4 py-3">
                      <Badge status={h.status} />
                    </td>
                    <td className="px-4 py-3 tabular-nums text-texto">
                      {data(h.publicado_em)}
                    </td>
                    <td className="px-4 py-3 tabular-nums text-texto-suave">
                      {data(h.atualizado_em)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ul className="mt-3 flex flex-col gap-3 md:hidden">
            {historias.map((h) => (
              <li key={h.id}>
                <Link
                  href={`/admin/historias/${h.id}`}
                  className="flex flex-col gap-1.5 rounded-xl border border-borda bg-superficie p-4 transition-colors hover:border-destaque"
                >
                  <span className="flex items-start justify-between gap-3">
                    <span className="font-semibold text-titulo">
                      {h.titulo}
                    </span>
                    <Badge status={h.status} />
                  </span>
                  <span className="text-sm text-texto-suave">
                    {h.santo?.nome ?? "Sem santo"} · atualizada em{" "}
                    <span className="tabular-nums">
                      {data(h.atualizado_em)}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
