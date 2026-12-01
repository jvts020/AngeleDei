import type { Metadata } from "next";
import Link from "next/link";
import { OracaoForm } from "@/components/admin/oracoes/OracaoForm";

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
      <OracaoForm
        inicial={{
          titulo: "",
          slug: "",
          texto: "",
          origem: "",
          categoria: "",
          status: "rascunho",
        }}
      />
    </div>
  );
}
