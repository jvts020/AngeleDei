import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = {
  title: "Entrar",
  robots: { index: false, follow: false },
};

// Fora do grupo (site): sem header/footer públicos.
// Quem já tem sessão é mandado para /admin pelo proxy (src/proxy.ts).
export default function LoginPage() {
  return (
    <main className="flex flex-1 items-center justify-center bg-fundo px-5 py-16">
      <div className="w-full max-w-sm">
        <p className="text-center font-serif text-[28px] font-semibold text-titulo">
          AngeleDei
        </p>
        <p className="mt-1 text-center text-sm text-texto-suave">
          Área da equipe editorial
        </p>

        <div className="mt-8 rounded-xl border border-borda bg-superficie p-6 md:p-8">
          <h1 className="font-serif text-2xl font-semibold text-titulo">
            Entrar
          </h1>
          <LoginForm />
        </div>

        <p className="mt-6 text-center">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center text-sm font-medium text-texto-suave transition-colors hover:text-destaque"
          >
            ← Voltar ao site
          </Link>
        </p>
      </div>
    </main>
  );
}
