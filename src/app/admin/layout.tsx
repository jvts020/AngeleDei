import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { AdminFrame } from "@/components/admin/AdminFrame";
import { BotaoSair } from "@/components/admin/BotaoSair";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { lerSessao } from "@/lib/auth/sessao";

export const metadata: Metadata = {
  title: { default: "Painel", template: "%s · Admin AngeleDei" },
  robots: { index: false, follow: false },
};

// Fora do grupo (site): sem header/footer públicos.
// A sessão vem de cookies, então a checagem fica dentro de <Suspense>
// (exigência do cacheComponents) e nada protegido renderiza antes dela.
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <Suspense fallback={<Carregando />}>
      <Portao>{children}</Portao>
    </Suspense>
  );
}

async function Portao({ children }: { children: ReactNode }) {
  const sessao = await lerSessao();

  if (sessao.estado === "anonimo") redirect("/login");
  if (sessao.estado === "sem-papel")
    return <AcessoNegado email={sessao.email} />;

  return (
    <AdminFrame
      usuario={
        <>
          <span
            className="hidden max-w-[220px] truncate text-sm text-texto-suave sm:inline"
            title={sessao.email ?? undefined}
          >
            <span className="font-semibold text-titulo">{sessao.nome}</span>
            <span className="ml-1.5">· {sessao.papel}</span>
          </span>
          <ThemeToggle />
          <BotaoSair />
        </>
      }
    >
      {children}
    </AdminFrame>
  );
}

function Carregando() {
  return (
    <div className="flex flex-1 items-center justify-center bg-fundo p-8">
      <p role="status" className="text-sm text-texto-suave">
        Verificando acesso…
      </p>
    </div>
  );
}

function AcessoNegado({ email }: { email: string | null }) {
  return (
    <main className="flex flex-1 items-center justify-center bg-fundo px-5 py-16">
      <div className="w-full max-w-md rounded-xl border border-borda bg-superficie p-6 text-center md:p-8">
        <h1 className="font-serif text-2xl font-semibold text-titulo">
          Acesso não autorizado
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-texto-suave">
          {email ? (
            <>
              A conta <strong className="text-texto">{email}</strong> não tem
              papel de editor ou administrador.
            </>
          ) : (
            "Esta conta não tem papel de editor ou administrador."
          )}{" "}
          Peça a um administrador para liberar o acesso.
        </p>
        <BotaoSair className="mt-6" />
      </div>
    </main>
  );
}
