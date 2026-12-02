import type { Metadata } from "next";
import Link from "next/link";
import { FestaForm } from "@/components/admin/festas/FestaForm";

export const metadata: Metadata = { title: "Nova festa" };

export default function NovaFestaPage() {
  return (
    <div className="mx-auto max-w-[760px]">
      <Link
        href="/admin/festas"
        className="inline-flex min-h-11 items-center text-sm text-texto-suave hover:text-destaque"
      >
        ← Festas
      </Link>
      <h1 className="mb-6 font-serif text-3xl font-semibold text-titulo">
        Nova festa
      </h1>
      <FestaForm
        inicial={{
          dia: Number.NaN,
          mes: 0,
          titulo: "",
          descricao: "",
          tipo: "festa",
          dia_fim: Number.NaN,
          mes_fim: 0,
          link: "",
        }}
      />
    </div>
  );
}
