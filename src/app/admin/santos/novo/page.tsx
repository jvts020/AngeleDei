import type { Metadata } from "next";
import Link from "next/link";
import { SantoForm } from "@/components/admin/santos/SantoForm";

export const metadata: Metadata = { title: "Novo santo" };

export default function NovoSantoPage() {
  return (
    <div className="mx-auto max-w-[760px]">
      <Link
        href="/admin/santos"
        className="inline-flex min-h-11 items-center text-sm text-texto-suave hover:text-destaque"
      >
        ← Santos
      </Link>
      <h1 className="mb-6 font-serif text-3xl font-semibold text-titulo">
        Novo santo
      </h1>
      <SantoForm />
    </div>
  );
}
