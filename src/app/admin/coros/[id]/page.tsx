import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CoroForm } from "@/components/admin/coros/CoroForm";
import { coroPorId } from "@/lib/admin/coros";
import { lerSessao } from "@/lib/auth/sessao";
import { ancoraCoro, infoHierarquia } from "@/lib/coros-info";

export const metadata: Metadata = { title: "Editar coro" };

export default function EditarCoroPage({
  params,
}: PageProps<"/admin/coros/[id]">) {
  return (
    <div className="mx-auto max-w-[900px]">
      <Link
        href="/admin/coros"
        className="inline-flex min-h-11 items-center text-sm text-texto-suave hover:text-destaque"
      >
        ← Coros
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
  params: PageProps<"/admin/coros/[id]">["params"];
}) {
  if ((await lerSessao()).estado !== "ok") return null;
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id < 1 || id > 9) notFound();
  const c = await coroPorId(id);
  if (!c) notFound();

  return (
    <>
      <p className="text-xs font-semibold uppercase tracking-[2px] text-destaque">
        {infoHierarquia(c.hierarquia).titulo}
      </p>
      <h1 className="mt-1 font-serif text-3xl font-semibold text-titulo">
        {c.nome}
      </h1>
      <a
        href={`/coros#${ancoraCoro(c.nome)}`}
        target="_blank"
        rel="noopener noreferrer"
        className="mb-6 inline-flex min-h-11 items-center text-sm text-texto-suave hover:text-destaque"
      >
        Ver no site ↗
      </a>
      <CoroForm
        id={c.id}
        inicial={{
          significado: c.significado ?? "",
          missao: c.missao ?? "",
          referencias: c.referencias ?? "",
          frase: c.frase ?? "",
          descricao_md: c.descricao_md ?? "",
          imagem: c.imagem
            ? { id: c.imagem.id, url: c.imagem.url, alt: c.imagem.alt }
            : null,
        }}
      />
    </>
  );
}
