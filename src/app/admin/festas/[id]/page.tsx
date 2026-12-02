import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ExcluirRegistro } from "@/components/admin/ExcluirRegistro";
import { FestaForm } from "@/components/admin/festas/FestaForm";
import { excluirFesta } from "@/lib/acoes/festas";
import { festaPorId } from "@/lib/admin/oracoes-festas";
import { lerSessao } from "@/lib/auth/sessao";
import { dataPorExtenso } from "@/lib/dados/tempo";

export const metadata: Metadata = { title: "Editar festa" };

export default function EditarFestaPage({
  params,
}: PageProps<"/admin/festas/[id]">) {
  return (
    <div className="mx-auto max-w-[760px]">
      <Link
        href="/admin/festas"
        className="inline-flex min-h-11 items-center text-sm text-texto-suave hover:text-destaque"
      >
        ← Festas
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
  params: PageProps<"/admin/festas/[id]">["params"];
}) {
  if ((await lerSessao()).estado !== "ok") return null;
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) notFound();
  const f = await festaPorId(id);
  if (!f) notFound();

  return (
    <>
      <h1 className="mb-6 font-serif text-3xl font-semibold text-titulo">
        {f.titulo}
      </h1>
      <FestaForm
        id={f.id}
        inicial={{
          dia: f.dia,
          mes: f.mes,
          titulo: f.titulo,
          descricao: f.descricao ?? "",
          tipo: f.tipo,
          dia_fim: f.dia_fim ?? Number.NaN,
          mes_fim: f.mes_fim ?? 0,
          link: f.link ?? "",
        }}
      />
      <div className="mt-12">
        <ExcluirRegistro
          titulo="Excluir festa"
          explicacao="A festa sai do calendário e da home."
          nome={`${f.titulo} (${dataPorExtenso(f.dia, f.mes)})`}
          excluir={excluirFesta.bind(null, f.id)}
        />
      </div>
    </>
  );
}
