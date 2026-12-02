import { BarraNavegacao } from "@/components/layout/BarraNavegacao";
import { BotaoTopo } from "@/components/layout/BotaoTopo";
import { BottomNav } from "@/components/layout/BottomNav";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { TransicaoPagina } from "@/components/layout/TransicaoPagina";

// Layout das páginas públicas: header fixo, rodapé e barra de atalhos.
// O /admin fica fora do grupo (site) e não herda este header.
export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    // pb no celular: espaço para a barra de atalhos fixa (BottomNav).
    <div className="flex flex-1 flex-col pb-[calc(2.8125rem+env(safe-area-inset-bottom))] md:pb-0">
      <Header />
      <BarraNavegacao />
      <main id="conteudo" className="flex flex-1 flex-col bg-fundo">
        {/* Troca de página: crossfade de 200ms só no conteúdo (classe
            "pagina" em globals.css); header e rodapé não animam. Ver
            TransicaoPagina (liga só depois da hidratação). */}
        <TransicaoPagina>{children}</TransicaoPagina>
      </main>
      <Footer />
      <BotaoTopo />
      <BottomNav />
    </div>
  );
}
