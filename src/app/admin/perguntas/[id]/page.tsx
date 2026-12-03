import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ExcluirRegistro } from "@/components/admin/ExcluirRegistro";
import { PerguntaForm } from "@/components/admin/perguntas/PerguntaForm";
import { excluirPergunta } from "@/lib/acoes/perguntas";
import { perguntaPorId } from "@/lib/admin/perguntas";
import { lerSessao } from "@/lib/auth/sessao";

export const metadata: Metadata = { title: "Editar pergunta" };

export default function EditarPerguntaPage({
  params,
}: PageProps<"/admin/perguntas/[id]">) {
  return (
    <div className="mx-auto max-w-[760px]">
      <Link
        href="/admin/perguntas"
        className="inline-flex min-h-11 items-center text-sm text-texto-suave hover:text-destaque"
      >
        ← Perguntas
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
  params: PageProps<"/admin/perguntas/[id]">["params"];
}) {
  if ((await lerSessao()).estado !== "ok") return null;
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) notFound();
  const p = await perguntaPorId(id);
  if (!p) notFound();

  return (
    <>
      <h1 className="mb-6 font-serif text-3xl font-semibold text-titulo">
        {p.pergunta}
      </h1>
      <PerguntaForm
        id={p.id}
        inicial={{
          pergunta: p.pergunta,
          slug: p.slug,
          categoria: p.categoria,
          resposta_md: p.resposta_md,
          status: p.status,
        }}
      />
      <div className="mt-12">
        <ExcluirRegistro
          titulo="Excluir pergunta"
          explicacao="A pergunta sai de /perguntas e da home."
          nome={p.pergunta}
          aviso={
            p.status === "publicado"
              ? "Ela está publicada e sairá do site imediatamente."
              : undefined
          }
          excluir={excluirPergunta.bind(null, p.id)}
        />
      </div>
    </>
  );
}
