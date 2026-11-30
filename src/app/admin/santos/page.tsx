import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import {
  BOTAO_PRIMARIO,
  BOTAO_SECUNDARIO,
  CAMPO,
} from "@/components/admin/estilos";
import { listarSantos, type SantoAdmin } from "@/lib/admin/santos";
import { lerSessao } from "@/lib/auth/sessao";

export const metadata: Metadata = { title: "Santos" };

const AVISOS: Record<string, string> = {
  salvo: "Santo salvo.",
  excluido: "Santo excluído.",
};

export default function SantosPage({
  searchParams,
}: PageProps<"/admin/santos">) {
  return (
    <div className="mx-auto max-w-[1100px]">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-titulo">
            Santos
          </h1>
          <p className="mt-1 text-sm text-texto-suave">
            Os santos das histórias, com retrato e datas.
          </p>
        </div>
        <Link href="/admin/santos/novo" className={BOTAO_PRIMARIO}>
          Novo santo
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

function texto(v: string | string[] | undefined) {
  return (Array.isArray(v) ? v[0] : v) ?? "";
}

function Retrato({ santo, tamanho }: { santo: SantoAdmin; tamanho: number }) {
  return (
    <span
      className="relative block shrink-0 overflow-hidden rounded-full border border-borda bg-superficie-alt"
      style={{ width: tamanho, height: tamanho }}
    >
      {santo.retrato && (
        <Image
          src={santo.retrato.url}
          alt=""
          fill
          sizes={`${tamanho}px`}
          className="object-cover object-top"
        />
      )}
    </span>
  );
}

async function Lista({
  searchParams,
}: {
  searchParams: PageProps<"/admin/santos">["searchParams"];
}) {
  if ((await lerSessao()).estado !== "ok") return null;

  const params = await searchParams;
  const q = texto(params.q).trim();
  const aviso = AVISOS[texto(params.aviso)];
  const santos = await listarSantos(q);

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
        aria-label="Buscar santos"
        className="mt-6 flex flex-wrap items-end gap-3"
      >
        <div className="flex min-w-[220px] flex-1 flex-col gap-1">
          <label
            htmlFor="busca-santo"
            className="text-xs font-semibold text-texto"
          >
            Buscar por nome
          </label>
          <input
            id="busca-santo"
            name="q"
            type="search"
            defaultValue={q}
            className={`${CAMPO} h-11 text-sm`}
          />
        </div>
        <button type="submit" className={BOTAO_SECUNDARIO}>
          Buscar
        </button>
        {q && (
          <Link
            href="/admin/santos"
            className="inline-flex min-h-11 items-center px-2 text-sm text-texto-suave hover:text-destaque"
          >
            Limpar
          </Link>
        )}
      </form>

      <p className="mt-4 text-sm text-texto-suave">
        {santos.length === 0
          ? "Nenhum santo encontrado."
          : `${santos.length} ${santos.length === 1 ? "santo" : "santos"}`}
      </p>

      {santos.length > 0 && (
        <>
          {/* Desktop: tabela */}
          <div className="mt-3 hidden overflow-hidden rounded-xl border border-borda bg-superficie md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-borda bg-superficie-alt text-xs uppercase tracking-[1px] text-texto-suave">
                <tr>
                  <th scope="col" className="w-16 px-4 py-3">
                    <span className="sr-only">Retrato</span>
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Nome
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Festa
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-3 text-right font-semibold"
                  >
                    Histórias
                  </th>
                  <th scope="col" className="px-4 py-3">
                    <span className="sr-only">Ações</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-borda">
                {santos.map((s) => (
                  <tr
                    key={s.id}
                    className="transition-colors hover:bg-superficie-alt/60"
                  >
                    <td className="px-4 py-2">
                      <Retrato santo={s} tamanho={40} />
                    </td>
                    <td className="px-4 py-2">
                      <Link
                        href={`/admin/santos/${s.id}`}
                        className="font-semibold text-titulo hover:text-destaque"
                      >
                        {s.nome}
                      </Link>
                      <span className="block font-mono text-xs text-texto-suave">
                        {s.slug}
                      </span>
                    </td>
                    <td className="px-4 py-2 text-texto">{s.festa || "—"}</td>
                    <td className="px-4 py-2 text-right tabular-nums text-texto">
                      {s.totalHistorias}
                    </td>
                    <td className="px-4 py-2 text-right">
                      <Link
                        href={`/admin/santos/${s.id}`}
                        aria-label={`Editar ${s.nome}`}
                        className="inline-flex min-h-11 items-center px-2 text-sm font-medium text-texto-suave hover:text-destaque"
                      >
                        Editar
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Celular: cards */}
          <ul className="mt-3 flex flex-col gap-3 md:hidden">
            {santos.map((s) => (
              <li key={s.id}>
                <Link
                  href={`/admin/santos/${s.id}`}
                  className="flex items-center gap-3 rounded-xl border border-borda bg-superficie p-3 transition-colors hover:border-destaque"
                >
                  <Retrato santo={s} tamanho={48} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold text-titulo">
                      {s.nome}
                    </span>
                    <span className="block text-sm text-texto-suave">
                      {s.festa || "Festa não informada"} ·{" "}
                      <span className="tabular-nums">{s.totalHistorias}</span>{" "}
                      {s.totalHistorias === 1 ? "história" : "histórias"}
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
