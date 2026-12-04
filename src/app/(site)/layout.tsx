import { Analytics } from "@vercel/analytics/next";
import { BarraNavegacao } from "@/components/layout/BarraNavegacao";
import { BotaoTopo } from "@/components/layout/BotaoTopo";
import { BottomNav } from "@/components/layout/BottomNav";
import { FocoAoNavegar } from "@/components/layout/FocoAoNavegar";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { RegistrarApp } from "@/components/layout/RegistrarApp";
import { TransicaoPagina } from "@/components/layout/TransicaoPagina";

// Layout das páginas públicas: header fixo, rodapé e barra de atalhos.
// O /admin fica fora do grupo (site) e não herda este header.
export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    // pb no celular: espaço para a barra de atalhos fixa (BottomNav).
    <div className="flex flex-1 flex-col pb-[calc(2.8125rem+env(safe-area-inset-bottom))] md:pb-0">
      <Header />
      <BarraNavegacao />
      <FocoAoNavegar />
      <main
        id="conteudo"
        tabIndex={-1}
        className="flex flex-1 flex-col bg-fundo outline-none"
      >
        {/* Troca de página: crossfade de 200ms só no conteúdo (classe
            "pagina" em globals.css); header e rodapé não animam. Ver
            TransicaoPagina (só anima navegações do Link do site). */}
        <TransicaoPagina>{children}</TransicaoPagina>
      </main>
      <Footer />
      <BotaoTopo />
      <BottomNav />
      {/* Vercel Web Analytics: só em produção; injeta o script depois da
          hidratação (useEffect), fora do caminho do LCP. Fica neste layout
          (e na 404) para não medir /admin nem /login. */}
      {process.env.NODE_ENV === "production" && <Analytics />}
      {/* App instalável: service worker só em produção (em dev atrapalharia
          o recarregamento do código). */}
      {process.env.NODE_ENV === "production" && <RegistrarApp />}
    </div>
  );
}
