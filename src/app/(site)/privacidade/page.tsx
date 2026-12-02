import { OG_PADRAO } from "@/lib/site";
import type { Metadata } from "next";
import { Eyebrow } from "@/components/home/Secao";
import { Container } from "@/components/ui/Container";

// Página estática. [ENTRE COLCHETES] = para o responsável pelo site
// preencher (não inventar contatos).

const DESCRICAO =
  "Como o AngeleDei usa o seu e-mail: só para enviar histórias e catequeses quando a newsletter começar, com o seu consentimento.";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Privacidade",
    description: DESCRICAO,
    alternates: { canonical: "/privacidade" },
    openGraph: {
      images: OG_PADRAO,
      title: "Privacidade · AngeleDei",
      description: DESCRICAO,
      type: "website",
      locale: "pt_BR",
      siteName: "AngeleDei",
      url: "/privacidade",
    },
  };
}

const SECOES: { titulo: string; texto: string }[] = [
  {
    titulo: "Quais dados coletamos",
    texto:
      "Apenas o seu e-mail, quando você escolhe deixá-lo salvo no formulário da newsletter. Não pedimos nome, telefone nem outros dados.",
  },
  {
    titulo: "Para que usamos",
    texto:
      "Para enviar os conteúdos do AngeleDei — histórias dos santos e catequeses sobre os anjos — quando a newsletter começar. Nada além disso.",
  },
  {
    titulo: "Com base em quê",
    texto:
      "No seu consentimento, registrado no momento em que você confirma que quer deixar o e-mail salvo.",
  },
  {
    titulo: "Confirmação antes do primeiro envio",
    texto:
      "Quando a newsletter começar, você receberá primeiro uma mensagem pedindo para confirmar a inscrição. Sem essa confirmação, não enviaremos nada.",
  },
  {
    titulo: "Como cancelar ou pedir a exclusão",
    texto:
      "Todo e-mail terá um link para cancelar. A qualquer momento, você também pode pedir a exclusão do seu e-mail escrevendo para jvjvjv.rsantos@gmail.com.",
  },
  {
    titulo: "Compartilhamento",
    texto:
      "Não vendemos nem compartilhamos o seu e-mail com terceiros. A única exceção é o serviço usado para fazer o envio das mensagens, que o recebe apenas para isso.",
  },
];

export default function PrivacidadePage() {
  return (
    <div className="pb-16 pt-12 md:pb-24 md:pt-20">
      <Container>
        <article className="mx-auto max-w-[680px]">
          <header>
            <div className="anim-entrada">
              <Eyebrow>Privacidade</Eyebrow>
            </div>
            <h1 className="anim-entrada [--i:1] mt-2 font-serif text-[40px] font-semibold leading-[1.06] text-titulo md:text-[52px]">
              Como usamos seu <span className="whitespace-nowrap">e-mail</span>
            </h1>
            <p className="anim-entrada [--i:2] mt-4 text-[17px] leading-relaxed text-texto-suave md:text-[19px]">
              Em poucas palavras: guardamos só o seu e-mail, só com o seu
              consentimento, e só para enviar o que você pediu.
            </p>
          </header>
          <div className="mt-10 flex flex-col gap-8 md:mt-12">
            {SECOES.map((s) => (
              <section key={s.titulo}>
                <h2 className="font-serif text-[24px] font-semibold leading-tight text-titulo md:text-[26px]">
                  {s.titulo}
                </h2>
                <p className="mt-2 font-leitura text-[17px] leading-[1.7] text-texto">
                  {s.texto}
                </p>
              </section>
            ))}
          </div>
        </article>
      </Container>
    </div>
  );
}
