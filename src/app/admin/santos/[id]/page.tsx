import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ExcluirSanto } from "@/components/admin/santos/ExcluirSanto";
import { SantoForm } from "@/components/admin/santos/SantoForm";
import { santoPorId } from "@/lib/admin/santos";
import { lerSessao } from "@/lib/auth/sessao";

export const metadata: Metadata = { title: "Editar santo" };

export default function EditarSantoPage({
  params,
}: PageProps<"/admin/santos/[id]">) {
  return (
    <div className="mx-auto max-w-[760px]">
      <Link
        href="/admin/santos"
        className="inline-flex min-h-11 items-center text-sm text-texto-suave hover:text-destaque"
      >
        ← Santos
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
  params: PageProps<"/admin/santos/[id]">["params"];
}) {
  if ((await lerSessao()).estado !== "ok") return null;

  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) notFound();
  const santo = await santoPorId(id);
  if (!santo) notFound();

  return (
    <>
      <h1 className="mb-6 font-serif text-3xl font-semibold text-titulo">
        {santo.nome}
      </h1>
      <SantoForm
        id={santo.id}
        inicial={{
          nome: santo.nome,
          slug: santo.slug,
          resumo: santo.resumo ?? "",
          nascimento: santo.nascimento ?? "",
          morte: santo.morte ?? "",
          canonizacao: santo.canonizacao ?? "",
          festa: santo.festa ?? "",
          retrato: santo.retrato
            ? {
                id: santo.retrato.id,
                url: santo.retrato.url,
                alt: santo.retrato.alt,
              }
            : null,
        }}
      />
      <div className="mt-12">
        <ExcluirSanto
          id={santo.id}
          nome={santo.nome}
          totalHistorias={santo.totalHistorias}
        />
      </div>
    </>
  );
}
