import type { Metadata } from "next";
import { Eyebrow } from "@/components/home/Secao";
import { PaginasSalvas } from "@/components/layout/PaginasSalvas";
import { Container } from "@/components/ui/Container";

// Página mostrada pelo service worker quando não há internet e a página
// pedida nunca foi aberta neste aparelho. Fora do sitemap e dos buscadores.

export const metadata: Metadata = {
  title: "Sem internet",
  robots: { index: false, follow: false },
};

export default function OfflinePage() {
  return (
    <div className="pb-16 pt-12 md:pb-24 md:pt-20">
      <Container>
        <div className="mx-auto max-w-[640px] text-center">
          <Eyebrow>Sem internet</Eyebrow>
          <h1 className="mt-3 font-serif text-[40px] font-semibold leading-[1.06] text-titulo md:text-[56px]">
            Esta página ainda não foi salva
          </h1>
          <p className="mt-5 text-[17px] leading-relaxed text-texto-suave">
            Sem conexão, o AngeleDei abre as páginas que você já visitou neste
            aparelho. Enquanto a internet não volta, você pode rezar com uma
            delas.
          </p>
        </div>
        <div className="mx-auto mt-10 max-w-[640px]">
          <PaginasSalvas />
        </div>
      </Container>
    </div>
  );
}
