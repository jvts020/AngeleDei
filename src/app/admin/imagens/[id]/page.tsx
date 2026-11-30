import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { EditarImagemForm } from "@/components/admin/imagens/EditarImagemForm";
import { ExcluirImagem } from "@/components/admin/imagens/ExcluirImagem";
import { contarUsos, imagemPorId } from "@/lib/admin/imagens";
import { lerSessao } from "@/lib/auth/sessao";

export const metadata: Metadata = { title: "Editar imagem" };

export default function EditarImagemPage({
  params,
}: PageProps<"/admin/imagens/[id]">) {
  return (
    <div className="mx-auto max-w-[1000px]">
      <Link
        href="/admin/imagens"
        className="inline-flex min-h-11 items-center text-sm text-texto-suave hover:text-destaque"
      >
        ← Imagens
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
  params: PageProps<"/admin/imagens/[id]">["params"];
}) {
  if ((await lerSessao()).estado !== "ok") return null;

  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) notFound();

  const [imagem, usos] = await Promise.all([imagemPorId(id), contarUsos(id)]);
  if (!imagem) notFound();

  const criadoEm = new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: "America/Sao_Paulo",
  }).format(new Date(imagem.criado_em));

  return (
    <>
      <h1 className="font-serif text-3xl font-semibold text-titulo">
        {imagem.titulo || "Imagem sem título"}
      </h1>

      <div className="mt-6 grid gap-8 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <div>
          <div className="overflow-hidden rounded-xl border border-borda bg-superficie-alt">
            <Image
              src={imagem.url}
              alt={imagem.alt}
              width={imagem.largura ?? 800}
              height={imagem.altura ?? 800}
              sizes="(min-width: 768px) 400px, 100vw"
              className="h-auto w-full"
            />
          </div>
          <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
            <dt className="text-texto-suave">Arquivo</dt>
            <dd className="break-all text-texto">{imagem.storage_path}</dd>
            <dt className="text-texto-suave">Pasta</dt>
            <dd className="text-texto">{imagem.pasta || "—"}</dd>
            <dt className="text-texto-suave">Dimensões</dt>
            <dd className="tabular-nums text-texto">
              {imagem.largura && imagem.altura
                ? `${imagem.largura}×${imagem.altura}px`
                : "não informadas"}
            </dd>
            <dt className="text-texto-suave">Enviada em</dt>
            <dd className="tabular-nums text-texto">{criadoEm}</dd>
            <dt className="text-texto-suave">Uso</dt>
            <dd className="text-texto">
              {usos.total === 0
                ? "não usada"
                : `${usos.total} ${usos.total === 1 ? "lugar" : "lugares"}`}
            </dd>
          </dl>
          <a
            href={imagem.url}
            target="_blank"
            rel="noreferrer"
            className="mt-3 inline-flex min-h-11 items-center text-sm text-texto-suave hover:text-destaque"
          >
            Abrir arquivo original ↗
          </a>
        </div>

        <div className="flex flex-col gap-10">
          <EditarImagemForm
            id={imagem.id}
            inicial={{
              alt: imagem.alt,
              titulo: imagem.titulo ?? "",
              chave: imagem.chave ?? "",
            }}
          />
          <ExcluirImagem
            id={imagem.id}
            nome={imagem.titulo || imagem.storage_path}
            usos={usos}
          />
        </div>
      </div>
    </>
  );
}
