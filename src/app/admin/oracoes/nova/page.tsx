import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { OracaoForm } from "@/components/admin/oracoes/OracaoForm";
import { listarOracoes } from "@/lib/admin/oracoes-festas";

export const metadata: Metadata = { title: "Nova oração" };

export default function NovaOracaoPage() {
  return (
    <div className="mx-auto max-w-[760px]">
      <Link
        href="/admin/oracoes"
        className="inline-flex min-h-11 items-center text-sm text-texto-suave hover:text-destaque"
      >
        ← Orações
      </Link>
      <h1 className="mb-6 font-serif text-3xl font-semibold text-titulo">
        Nova oração
      </h1>
      <Suspense
        fallback={<p className="text-sm text-texto-suave">Carregando…</p>}
      >
        <FormNova />
      </Suspense>
    </div>
  );
}

// Lê as orações (cookies/sessão) para o campo "Versão em outra língua".
async function FormNova() {
  const oracoes = await listarOracoes();
  return (
    <OracaoForm
      outras={oracoes.map(({ slug, titulo }) => ({ slug, titulo }))}
      inicial={{
        titulo: "",
        slug: "",
        texto: "",
        origem: "",
        categoria: "",
        par_slug: "",
        status: "rascunho",
      }}
    />
  );
}
