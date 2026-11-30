import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { listarImagens } from "@/lib/admin/imagens";
import { lerSessao } from "@/lib/auth/sessao";
import { PASTAS } from "@/lib/imagens-config";

export const metadata: Metadata = { title: "Imagens" };

const CAMPO =
  "h-11 rounded-lg border border-texto-suave/70 bg-superficie px-3 text-sm text-texto focus:border-destaque focus:outline-2 focus:outline-offset-2 focus:outline-destaque";

export default function ImagensPage({
  searchParams,
}: PageProps<"/admin/imagens">) {
  return (
    <div className="mx-auto max-w-[1100px]">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-titulo">
            Imagens
          </h1>
          <p className="mt-1 text-sm text-texto-suave">
            Arte sacra de domínio público ou com licença, guardada no bucket
            “imagens”.
          </p>
        </div>
        <Link
          href="/admin/imagens/nova"
          className="inline-flex min-h-11 items-center rounded-full bg-titulo px-5 text-sm font-semibold text-superficie transition-colors hover:bg-titulo/90"
        >
          Enviar imagem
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

async function Lista({
  searchParams,
}: {
  searchParams: PageProps<"/admin/imagens">["searchParams"];
}) {
  if ((await lerSessao()).estado !== "ok") return null;

  const params = await searchParams;
  const q = texto(params.q).trim();
  const pasta = texto(params.pasta);
  const pastaValida = (PASTAS as readonly string[]).includes(pasta)
    ? pasta
    : "";
  const imagens = await listarImagens({ q, pasta: pastaValida });

  return (
    <>
      {/* GET: o filtro fica na URL e funciona sem JavaScript. */}
      <form
        role="search"
        aria-label="Filtrar imagens"
        className="mt-6 flex flex-wrap items-end gap-3 rounded-xl border border-borda bg-superficie p-4"
      >
        <div className="flex flex-col gap-1">
          <label
            htmlFor="filtro-pasta"
            className="text-xs font-semibold text-texto"
          >
            Pasta
          </label>
          <select
            id="filtro-pasta"
            name="pasta"
            defaultValue={pastaValida}
            className={CAMPO}
          >
            <option value="">Todas</option>
            {PASTAS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>
        <div className="flex min-w-[200px] flex-1 flex-col gap-1">
          <label
            htmlFor="filtro-q"
            className="text-xs font-semibold text-texto"
          >
            Buscar por título ou texto alternativo
          </label>
          <input
            id="filtro-q"
            name="q"
            type="search"
            defaultValue={q}
            className={CAMPO}
          />
        </div>
        <button
          type="submit"
          className="inline-flex min-h-11 items-center rounded-full border border-borda px-5 text-sm font-semibold text-titulo transition-colors hover:border-destaque hover:text-destaque"
        >
          Filtrar
        </button>
        {(q || pastaValida) && (
          <Link
            href="/admin/imagens"
            className="inline-flex min-h-11 items-center px-2 text-sm text-texto-suave hover:text-destaque"
          >
            Limpar
          </Link>
        )}
      </form>

      <p role="status" className="mt-4 text-sm text-texto-suave">
        {imagens.length === 0
          ? "Nenhuma imagem encontrada."
          : `${imagens.length} ${imagens.length === 1 ? "imagem" : "imagens"}`}
      </p>

      <ul className="mt-3 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {imagens.map((img) => (
          <li key={img.id}>
            <Link
              href={`/admin/imagens/${img.id}`}
              className="group flex h-full flex-col overflow-hidden rounded-xl border border-borda bg-superficie transition-colors hover:border-destaque"
            >
              <div className="relative aspect-square bg-superficie-alt">
                <Image
                  src={img.url}
                  alt={img.alt}
                  fill
                  sizes="(min-width: 1024px) 260px, (min-width: 640px) 30vw, 45vw"
                  className="object-cover"
                />
              </div>
              <div className="flex flex-1 flex-col gap-1.5 p-3">
                <span
                  className="truncate text-sm font-semibold text-titulo"
                  title={img.titulo ?? img.storage_path}
                >
                  {img.titulo || img.storage_path.split("/").pop()}
                </span>
                <span className="line-clamp-2 text-xs text-texto-suave">
                  {img.alt}
                </span>
                <span className="mt-auto flex flex-wrap gap-1.5 pt-1">
                  {img.pasta && (
                    <span className="rounded-full bg-superficie-alt px-2 py-0.5 text-[11px] text-texto">
                      {img.pasta}
                    </span>
                  )}
                  {img.chave && (
                    <span className="rounded-full border border-destaque px-2 py-0.5 text-[11px] font-semibold text-destaque">
                      {img.chave}
                    </span>
                  )}
                </span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
