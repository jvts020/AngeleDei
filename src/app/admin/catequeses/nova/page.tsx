import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CatequeseForm } from "@/components/admin/catequeses/CatequeseForm";
import { proximaOrdem } from "@/lib/admin/catequeses";
import { lerSessao } from "@/lib/auth/sessao";

export const metadata: Metadata = { title: "Nova lição" };

export default function NovaCatequesePage() {
  return (
    <div className="mx-auto max-w-[1200px]">
      <Link
        href="/admin/catequeses"
        className="inline-flex min-h-11 items-center text-sm text-texto-suave hover:text-destaque"
      >
        ← Catequeses
      </Link>
      <h1 className="mb-6 font-serif text-3xl font-semibold text-titulo">
        Nova lição
      </h1>
      <Suspense
        fallback={<p className="text-sm text-texto-suave">Carregando…</p>}
      >
        <Editor />
      </Suspense>
    </div>
  );
}

async function Editor() {
  if ((await lerSessao()).estado !== "ok") return null;
  const ordem = await proximaOrdem();
  return (
    <CatequeseForm
      inicial={{
        ordem,
        titulo: "",
        slug: "",
        resumo: "",
        corpo_md: "",
        referencias_cic: "",
        fontes: "",
        status: "rascunho",
        capa: null,
      }}
    />
  );
}
