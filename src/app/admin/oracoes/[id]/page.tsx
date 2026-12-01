import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ExcluirRegistro } from "@/components/admin/ExcluirRegistro";
import { OracaoForm } from "@/components/admin/oracoes/OracaoForm";
import { excluirOracao } from "@/lib/acoes/oracoes";
import { oracaoPorId } from "@/lib/admin/oracoes-festas";
import { lerSessao } from "@/lib/auth/sessao";

export const metadata: Metadata = { title: "Editar oração" };

export default function EditarOracaoPage({
  params,
}: PageProps<"/admin/oracoes/[id]">) {
  return (
    <div className="mx-auto max-w-[760px]">
      <Link
        href="/admin/oracoes"
        className="inline-flex min-h-11 items-center text-sm text-texto-suave hover:text-destaque"
      >
        ← Orações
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
  params: PageProps<"/admin/oracoes/[id]">["params"];
}) {
  if ((await lerSessao()).estado !== "ok") return null;
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) notFound();
  const o = await oracaoPorId(id);
  if (!o) notFound();

  return (
    <>
      <h1 className="mb-6 font-serif text-3xl font-semibold text-titulo">
        {o.titulo}
      </h1>
      <OracaoForm
        id={o.id}
        inicial={{
          titulo: o.titulo,
          slug: o.slug,
          texto: o.texto,
          origem: o.origem ?? "",
          categoria: o.categoria ?? "",
          status: o.status,
        }}
      />
      <div className="mt-12">
        <ExcluirRegistro
          titulo="Excluir oração"
          explicacao="A oração sai de /oracoes e da rotação da oração do dia."
          nome={o.titulo}
          aviso={
            o.status === "publicado"
              ? "Ela está publicada e sairá do site imediatamente."
              : undefined
          }
          excluir={excluirOracao.bind(null, o.id)}
        />
      </div>
    </>
  );
}
