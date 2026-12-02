import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { lerSessao } from "@/lib/auth/sessao";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Painel",
  robots: { index: false, follow: false },
};

export default function PainelPage() {
  return (
    <div className="mx-auto max-w-[1100px]">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-titulo">
            Painel
          </h1>
          <p className="mt-1 text-sm text-texto-suave">
            Visão geral do conteúdo do site.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/historias/nova"
            className="inline-flex min-h-11 items-center rounded-full bg-titulo px-5 text-sm font-semibold text-superficie transition-colors hover:bg-titulo/90"
          >
            Nova história
          </Link>
          <Link
            href="/admin/imagens/nova"
            className="inline-flex min-h-11 items-center rounded-full border border-borda px-5 text-sm font-semibold text-titulo transition-colors hover:border-destaque hover:text-destaque"
          >
            Enviar imagem
          </Link>
        </div>
      </div>

      <Suspense fallback={<GradeCarregando />}>
        <Contagens />
      </Suspense>
    </div>
  );
}

type Card = {
  rotulo: string;
  valor: number | null;
  detalhe?: string;
  href: string;
};

async function contar(
  tabela: string,
  filtro?: { coluna: string; valor: string },
): Promise<number | null> {
  const supabase = await createClient();
  let q = supabase.from(tabela).select("*", { count: "exact", head: true });
  if (filtro) q = q.eq(filtro.coluna, filtro.valor);
  const { count, error } = await q;
  if (error) {
    console.error(`contar(${tabela}):`, error.message);
    return null;
  }
  return count ?? 0;
}

async function Contagens() {
  // O layout já protege, mas a página confere de novo antes de ler dados
  // (layouts não re-executam em toda navegação). lerSessao é memoizada.
  const sessao = await lerSessao();
  if (sessao.estado !== "ok") return null;

  const [
    publicadas,
    rascunhos,
    catequeses,
    santos,
    imagens,
    oracoes,
    inscritos,
  ] = await Promise.all([
    contar("historias", { coluna: "status", valor: "publicado" }),
    contar("historias", { coluna: "status", valor: "rascunho" }),
    contar("catequeses"),
    contar("santos"),
    contar("imagens"),
    contar("oracoes"),
    contar("inscritos"),
  ]);

  const cards: Card[] = [
    {
      rotulo: "Histórias publicadas",
      valor: publicadas,
      detalhe: rascunhos === null ? undefined : `${rascunhos} em rascunho`,
      href: "/admin/historias",
    },
    { rotulo: "Catequeses", valor: catequeses, href: "/admin/catequeses" },
    { rotulo: "Santos", valor: santos, href: "/admin/santos" },
    { rotulo: "Imagens", valor: imagens, href: "/admin/imagens" },
    { rotulo: "Orações", valor: oracoes, href: "/admin/oracoes" },
    {
      rotulo: "Inscritos na newsletter",
      valor: inscritos,
      href: "/admin/inscritos",
    },
  ];

  return (
    <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {cards.map((c) => (
        <li key={c.rotulo}>
          <Link
            href={c.href}
            className="flex h-full flex-col rounded-xl border border-borda bg-superficie p-5 transition-colors hover:border-destaque"
          >
            <span className="text-sm font-medium text-texto-suave">
              {c.rotulo}
            </span>
            <span className="mt-2 font-sans text-4xl font-semibold tabular-nums text-titulo">
              {c.valor ?? "—"}
            </span>
            {c.detalhe && (
              <span className="mt-1 text-sm text-texto-suave">{c.detalhe}</span>
            )}
            {c.valor === null && (
              <span className="mt-1 text-sm text-destaque">Erro ao contar</span>
            )}
          </Link>
        </li>
      ))}
    </ul>
  );
}

function GradeCarregando() {
  return (
    <ul
      aria-hidden="true"
      className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
    >
      {Array.from({ length: 6 }, (_, i) => (
        <li
          key={i}
          className="h-[118px] animate-pulse rounded-xl border border-borda bg-superficie-alt motion-reduce:animate-none"
        />
      ))}
    </ul>
  );
}
