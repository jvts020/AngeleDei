import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CatequeseForm } from "@/components/admin/catequeses/CatequeseForm";
import { ExcluirCatequese } from "@/components/admin/catequeses/ExcluirCatequese";
import { catequesePorId } from "@/lib/admin/catequeses";
import { lerSessao } from "@/lib/auth/sessao";

export const metadata: Metadata = { title: "Editar lição" };

export default function EditarCatequesePage({
  params,
}: PageProps<"/admin/catequeses/[id]">) {
  return (
    <div className="mx-auto max-w-[1200px]">
      <Link
        href="/admin/catequeses"
        className="inline-flex min-h-11 items-center text-sm text-texto-suave hover:text-destaque"
      >
        ← Catequeses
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
  params: PageProps<"/admin/catequeses/[id]">["params"];
}) {
  if ((await lerSessao()).estado !== "ok") return null;
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) notFound();
  const c = await catequesePorId(id);
  if (!c) notFound();

  return (
    <>
      <h1 className="mb-6 font-serif text-3xl font-semibold text-titulo">
        <span className="mr-2 text-destaque tabular-nums">
          {String(c.ordem).padStart(2, "0")}
        </span>
        {c.titulo}
      </h1>
      <CatequeseForm
        id={c.id}
        inicial={{
          ordem: c.ordem,
          titulo: c.titulo,
          slug: c.slug,
          resumo: c.resumo ?? "",
          corpo_md: c.corpo_md,
          referencias_cic: c.referencias_cic ?? "",
          fontes: c.fontes ?? "",
          status: c.status,
          capa: c.capa
            ? { id: c.capa.id, url: c.capa.url, alt: c.capa.alt }
            : null,
        }}
      />
      <div className="mt-12 max-w-[760px]">
        <ExcluirCatequese
          id={c.id}
          titulo={c.titulo}
          publicada={c.status === "publicado"}
        />
      </div>
    </>
  );
}
