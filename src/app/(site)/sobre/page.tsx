import type { Metadata } from "next";
import Link from "next/link";
import { Eyebrow } from "@/components/home/Secao";
import { Container } from "@/components/ui/Container";
import { Ornamento } from "@/components/ui/Ornamento";

// Página estática. Trechos [ENTRE COLCHETES] são para o responsável pelo
// site preencher — não inventar nomes, contatos ou instituições.

const DESCRICAO =
  "O AngeleDei divulga a doutrina católica sobre os Santos Anjos, em comunhão com o Magistério da Igreja.";

export async function generateMetadata(): Promise<Metadata> {
  return {
    // O template do layout acrescenta " · AngeleDei".
    title: "Sobre",
    description: DESCRICAO,
    alternates: { canonical: "/sobre" },
    openGraph: {
      title: "Sobre o AngeleDei",
      description: DESCRICAO,
      type: "website",
      locale: "pt_BR",
      siteName: "AngeleDei",
      url: "/sobre",
    },
  };
}

const TITULO_SECAO =
  "font-serif text-[28px] font-semibold leading-tight text-titulo md:text-[34px]";
const TEXTO =
  "flex flex-col gap-4 text-[17px] leading-relaxed text-texto md:text-[18px]";
const LINK =
  "text-destaque underline decoration-destaque/40 underline-offset-4 hover:decoration-destaque";

export default function SobrePage() {
  return (
    <div className="pb-16 pt-12 md:pb-24 md:pt-20">
      <Container>
        <div className="mx-auto max-w-[720px]">
          <header>
            <Eyebrow>Sobre</Eyebrow>
            <h1 className="mt-2 font-serif text-[40px] font-semibold leading-[1.06] text-titulo md:text-[56px]">
              Sobre o AngeleDei
            </h1>
            <p className="mt-4 text-[17px] leading-relaxed text-texto-suave md:text-[19px]">
              {DESCRICAO}
            </p>
          </header>

          <Ornamento className="my-12" />

          <div className="flex flex-col gap-14">
            <section aria-labelledby="missao" className="flex flex-col gap-4">
              <h2 id="missao" className={TITULO_SECAO}>
                Nossa missão
              </h2>
              <div className={TEXTO}>
                <p>
                  O AngeleDei nasceu para ajudar os fiéis a conhecer e amar os
                  Santos Anjos: as histórias dos santos que viveram em amizade
                  com o seu anjo da guarda, a catequese sobre a natureza e a
                  missão dos anjos, os nove coros, as orações e as festas
                  litúrgicas.
                </p>
                <p>[QUEM MANTÉM O SITE E COMO O PROJETO COMEÇOU]</p>
                <p>
                  [CONTATO: E-MAIL OU FORMULÁRIO PARA SUGESTÕES E CORREÇÕES]
                </p>
              </div>
            </section>

            <section
              aria-labelledby="magisterio"
              className="flex flex-col gap-4"
            >
              <h2 id="magisterio" className={TITULO_SECAO}>
                Fidelidade ao Magistério
              </h2>
              <div className={TEXTO}>
                <p>
                  A existência dos anjos é uma verdade de fé, ensinada pelo
                  Catecismo da Igreja Católica nos parágrafos §328–336. Todo o
                  conteúdo deste site procura estar em comunhão com o Magistério
                  da Igreja.
                </p>
                <p>
                  Os fatos narrados sobre os santos são acompanhados das fontes
                  consultadas. Quando uma tradição piedosa não é ensinamento
                  definido da Igreja, como a organização dos{" "}
                  <Link href="/coros" className={LINK}>
                    nove coros
                  </Link>
                  , isso é indicado no texto.
                </p>
                <p>[REVISÃO DOUTRINAL: QUEM REVISA OS TEXTOS, SE HOUVER]</p>
                <p>
                  <a
                    href="https://www.vatican.va/archive/cathechism_po/index_new/prima-parte_po.html"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={LINK}
                  >
                    Ler o Catecismo da Igreja Católica no site do Vaticano
                  </a>
                  <span className="sr-only"> (abre em nova aba)</span>
                </p>
              </div>
            </section>

            <section aria-labelledby="imagens" className="flex flex-col gap-4">
              <h2 id="imagens" className={TITULO_SECAO}>
                Imagens
              </h2>
              <div className={TEXTO}>
                <p>
                  As imagens usadas no site são obras de arte sacra em domínio
                  público ou reproduzidas com autorização dos detentores dos
                  direitos.
                </p>
                <p>[COMO SÃO INDICADOS OS CRÉDITOS DE CADA IMAGEM]</p>
                <p>[CONTATO PARA SOLICITAR CRÉDITO OU REMOÇÃO DE UMA IMAGEM]</p>
              </div>
            </section>
          </div>
        </div>
      </Container>
    </div>
  );
}
