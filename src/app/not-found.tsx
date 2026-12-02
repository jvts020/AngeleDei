import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import { BottomNav } from "@/components/layout/BottomNav";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { IconeAsas } from "@/components/layout/IconeAsas";
import { Container } from "@/components/ui/Container";
import Link from "@/components/ui/Link";

// 404 do site inteiro. Fica na raiz (fora do grupo (site)), então monta o
// próprio header, rodapé e barra de atalhos.

export const metadata: Metadata = {
  title: "Página não encontrada",
  robots: { index: false },
};

export default function NaoEncontrada() {
  return (
    <div className="flex flex-1 flex-col pb-[calc(2.8125rem+env(safe-area-inset-bottom))] md:pb-0">
      <Header />
      <main
        id="conteudo"
        tabIndex={-1}
        className="flex flex-1 flex-col bg-fundo outline-none"
      >
        <Container className="flex flex-1 flex-col items-center justify-center py-20 text-center md:py-28">
          <IconeAsas tamanho={56} className="text-dourado" />
          <p className="mt-6 text-xs font-semibold uppercase tracking-[3px] text-destaque">
            Erro 404
          </p>
          <h1 className="mt-3 max-w-[640px] font-serif text-[38px] font-semibold leading-[1.08] text-titulo md:text-[52px]">
            Esta página se perdeu no caminho
          </h1>
          <p className="mt-4 max-w-[520px] text-[17px] leading-relaxed text-texto-suave">
            O endereço pode ter mudado ou não existir mais. Mas o seu anjo da
            guarda sabe o caminho de volta.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/"
              className="inline-flex min-h-11 items-center justify-center rounded-full bg-dourado px-6 text-[15px] font-semibold text-sobre-dourado transition duration-200 hover:brightness-105 active:scale-[0.98]"
            >
              Voltar ao início
            </Link>
            <Link
              href="/historias"
              className="inline-flex min-h-11 items-center justify-center rounded-full border border-titulo/30 px-6 text-[15px] font-medium text-titulo transition-colors hover:border-destaque hover:text-destaque"
            >
              Ler as histórias
            </Link>
          </div>
        </Container>
      </main>
      <Footer />
      <BottomNav />
      {process.env.NODE_ENV === "production" && <Analytics />}
    </div>
  );
}
