import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { HistoriaForm } from "@/components/admin/historias/HistoriaForm";
import { opcoesDeSantos, todasAsTags } from "@/lib/admin/historias";
import { lerSessao } from "@/lib/auth/sessao";

export const metadata: Metadata = { title: "Nova história" };

export default function NovaHistoriaPage() {
  return (
    <div className="mx-auto max-w-[1200px]">
      <Link
        href="/admin/historias"
        className="inline-flex min-h-11 items-center text-sm text-texto-suave hover:text-destaque"
      >
        ← Histórias
      </Link>
      <h1 className="mb-6 font-serif text-3xl font-semibold text-titulo">
        Nova história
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
  const [santos, tags] = await Promise.all([opcoesDeSantos(), todasAsTags()]);
  return <HistoriaForm santos={santos} tags={tags} />;
}
