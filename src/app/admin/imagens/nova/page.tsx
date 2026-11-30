import type { Metadata } from "next";
import Link from "next/link";
import { EnviarImagemForm } from "@/components/admin/imagens/EnviarImagemForm";

export const metadata: Metadata = { title: "Enviar imagem" };

export default function NovaImagemPage() {
  return (
    <div className="mx-auto max-w-[720px]">
      <Link
        href="/admin/imagens"
        className="inline-flex min-h-11 items-center text-sm text-texto-suave hover:text-destaque"
      >
        ← Imagens
      </Link>
      <h1 className="font-serif text-3xl font-semibold text-titulo">
        Enviar imagem
      </h1>
      <p className="mt-1 text-sm text-texto-suave">
        A imagem é redimensionada no navegador (até 2560px) e convertida para
        WebP antes do envio. Use só arte sacra de domínio público ou com
        licença.
      </p>
      <EnviarImagemForm />
    </div>
  );
}
