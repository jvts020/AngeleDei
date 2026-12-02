import type { Metadata } from "next";
import { Suspense } from "react";
import { BOTAO_SECUNDARIO } from "@/components/admin/estilos";
import { TabelaInscritos } from "@/components/admin/inscritos/TabelaInscritos";
import { listarInscritos } from "@/lib/admin/inscritos";
import { lerSessao } from "@/lib/auth/sessao";

export const metadata: Metadata = { title: "Inscritos" };

export default function InscritosAdminPage() {
  return (
    <div className="mx-auto max-w-[1000px]">
      <h1 className="font-serif text-3xl font-semibold text-titulo">
        Inscritos
      </h1>
      <p className="mt-1 text-sm text-texto-suave">
        E-mails salvos para a newsletter (modo “em breve”). Ninguém recebe nada
        antes de confirmar a inscrição.
      </p>
      <Suspense
        fallback={<p className="mt-8 text-sm text-texto-suave">Carregando…</p>}
      >
        <Conteudo />
      </Suspense>
    </div>
  );
}

async function Conteudo() {
  if ((await lerSessao()).estado !== "ok") return null;
  const inscritos = await listarInscritos();
  const confirmados = inscritos.filter((i) => i.confirmado).length;

  return (
    <>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-borda bg-superficie px-5 py-4">
        <p className="text-texto">
          <strong className="font-serif text-3xl font-semibold text-titulo tabular-nums">
            {inscritos.length}
          </strong>{" "}
          {inscritos.length === 1 ? "inscrito" : "inscritos"}
          <span className="text-sm text-texto-suave">
            {" "}
            · {confirmados} {confirmados === 1 ? "confirmado" : "confirmados"}
          </span>
        </p>
        {inscritos.length > 0 && (
          // Download de arquivo: <a> simples (não é navegação).
          <a href="/admin/inscritos/csv" download className={BOTAO_SECUNDARIO}>
            Exportar CSV
          </a>
        )}
      </div>
      <TabelaInscritos inscritos={inscritos} />
    </>
  );
}
