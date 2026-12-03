import type { Metadata } from "next";
import Link from "next/link";
import { PerguntaForm } from "@/components/admin/perguntas/PerguntaForm";

export const metadata: Metadata = { title: "Nova pergunta" };

export default function NovaPerguntaPage() {
  return (
    <div className="mx-auto max-w-[760px]">
      <Link
        href="/admin/perguntas"
        className="inline-flex min-h-11 items-center text-sm text-texto-suave hover:text-destaque"
      >
        ← Perguntas
      </Link>
      <h1 className="mb-6 font-serif text-3xl font-semibold text-titulo">
        Nova pergunta
      </h1>
      <PerguntaForm
        inicial={{
          pergunta: "",
          slug: "",
          categoria: "anjo-da-guarda",
          resposta_md: "",
          status: "rascunho",
        }}
      />
    </div>
  );
}
