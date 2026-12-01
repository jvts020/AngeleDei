import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { listarCorosAdmin } from "@/lib/admin/coros";
import { lerSessao } from "@/lib/auth/sessao";
import { infoHierarquia } from "@/lib/coros-info";

export const metadata: Metadata = { title: "Coros" };

function texto(v: string | string[] | undefined) {
  return (Array.isArray(v) ? v[0] : v) ?? "";
}

export default function CorosAdminPage({
  searchParams,
}: PageProps<"/admin/coros">) {
  return (
    <div className="mx-auto max-w-[900px]">
      <h1 className="font-serif text-3xl font-semibold text-titulo">Coros</h1>
      <p className="mt-1 text-sm text-texto-suave">
        Os nove coros são fixos. Aqui se edita a descrição e a imagem de cada
        um.
      </p>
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
  searchParams: PageProps<"/admin/coros">["searchParams"];
}) {
  if ((await lerSessao()).estado !== "ok") return null;
  const salvo = texto((await searchParams).aviso) === "salvo";
  const coros = await listarCorosAdmin();
  const hierarquias = [1, 2, 3].map((n) => ({
    n,
    coros: coros.filter((c) => c.hierarquia === n),
  }));

  return (
    <>
      {salvo && (
        <p
          role="status"
          className="mt-6 rounded-lg border border-borda bg-superficie-alt px-4 py-3 text-sm font-medium text-texto"
        >
          Coro salvo.
        </p>
      )}
      {hierarquias.map(({ n, coros: lista }) => (
        <section key={n} aria-labelledby={`h${n}`} className="mt-8">
          <h2
            id={`h${n}`}
            className="text-xs font-semibold uppercase tracking-[2px] text-destaque"
          >
            {infoHierarquia(n).titulo}
          </h2>
          <ul className="mt-3 flex flex-col gap-2">
            {lista.map((c) => (
              <li key={c.id}>
                <Link
                  href={`/admin/coros/${c.id}`}
                  className="flex items-center gap-4 rounded-xl border border-borda bg-superficie p-3 transition-colors hover:border-destaque"
                >
                  <span className="relative block h-12 w-12 shrink-0 overflow-hidden rounded-full border border-borda bg-superficie-alt">
                    {c.imagem && (
                      <Image
                        src={c.imagem.url}
                        alt=""
                        fill
                        sizes="48px"
                        className="object-cover object-top"
                      />
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-serif text-xl font-semibold text-titulo">
                      {c.nome}
                    </span>
                    <span className="block truncate text-sm text-texto-suave">
                      {c.frase ?? "Sem frase"}
                      {" · "}
                      {
                        [
                          c.significado,
                          c.missao,
                          c.referencias,
                          c.frase,
                        ].filter(Boolean).length
                      }
                      /4 campos · {c.imagem ? "com imagem" : "sem imagem"}
                    </span>
                  </span>
                  <span className="text-sm font-medium text-texto-suave">
                    Editar
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
