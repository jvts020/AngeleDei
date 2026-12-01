import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ExcluirHistoria } from "@/components/admin/historias/ExcluirHistoria";
import { HistoriaForm } from "@/components/admin/historias/HistoriaForm";
import {
  historiaPorId,
  opcoesDeSantos,
  todasAsTags,
} from "@/lib/admin/historias";
import { lerSessao } from "@/lib/auth/sessao";

export const metadata: Metadata = { title: "Editar história" };

export default function EditarHistoriaPage({
  params,
}: PageProps<"/admin/historias/[id]">) {
  return (
    <div className="mx-auto max-w-[1200px]">
      <Link
        href="/admin/historias"
        className="inline-flex min-h-11 items-center text-sm text-texto-suave hover:text-destaque"
      >
        ← Histórias
      </Link>
      <Suspense
        fallback={<p className="mt-4 text-sm text-texto-suave">Carregando…</p>}
      >
        <Conteudo params={params} />
      </Suspense>
    </div>
  );
}

async function Conteudo({
  params,
}: {
  params: PageProps<"/admin/historias/[id]">["params"];
}) {
  if ((await lerSessao()).estado !== "ok") return null;

  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) notFound();
  const [historia, santos, tags] = await Promise.all([
    historiaPorId(id),
    opcoesDeSantos(),
    todasAsTags(),
  ]);
  if (!historia) notFound();

  return (
    <>
      <h1 className="mb-6 font-serif text-3xl font-semibold text-titulo">
        {historia.titulo}
      </h1>
      <HistoriaForm
        id={historia.id}
        santos={santos}
        tags={tags}
        inicial={{
          titulo: historia.titulo,
          slug: historia.slug,
          resumo: historia.resumo ?? "",
          corpo_md: historia.corpo_md,
          fontes: historia.fontes ?? "",
          status: historia.status,
          santo_id: historia.santo_id,
          capa: historia.capa
            ? {
                id: historia.capa.id,
                url: historia.capa.url,
                alt: historia.capa.alt,
              }
            : null,
          tags: historia.tags.map((t) => ({ id: t.id, nome: t.nome })),
          publicado_em: historia.publicado_em,
        }}
      />
      <div className="mt-12 max-w-[760px]">
        <ExcluirHistoria
          id={historia.id}
          titulo={historia.titulo}
          publicada={historia.status === "publicado"}
        />
      </div>
    </>
  );
}
