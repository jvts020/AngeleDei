import Link from "@/components/ui/Link";
import { Container } from "@/components/ui/Container";
import { anoAtual } from "@/lib/dados/ano";
import { BotaoInstalar } from "./BotaoInstalar";
import { IconeAsas } from "./IconeAsas";

// Rodapé mínimo: uma faixa escura nos dois temas (tokens fixos noite-escuro,
// rodape-* e noite-*). Fica fora da View Transition (só o <main> anima).
// --anel-foco: anel de foco dourado claro, com contraste sobre o fundo escuro.
export async function Footer() {
  const ano = await anoAtual();

  return (
    <footer className="border-t border-borda bg-noite-escuro text-rodape-texto [--anel-foco:var(--color-noite-destaque)]">
      <Container className="flex flex-col items-center gap-x-6 gap-y-2 py-6 text-center text-[13px] md:flex-row md:flex-wrap md:justify-between md:py-7 md:text-left">
        <div className="flex flex-col items-center gap-x-3 gap-y-1 md:flex-row">
          <Link
            href="/"
            className="group inline-flex min-h-11 items-center gap-2 text-rodape-titulo"
          >
            <IconeAsas
              tamanho={22}
              className="text-dourado transition-transform duration-500 ease-out motion-safe:group-hover:-translate-y-0.5"
            />
            <span className="font-serif text-[20px] font-semibold tracking-[0.3px]">
              AngeleDei
            </span>
          </Link>
          <span
            aria-hidden="true"
            className="hidden h-4 w-px bg-noite-borda md:block"
          />
          <p>Conteúdo em comunhão com o Catecismo da Igreja Católica</p>
        </div>

        <div className="flex flex-col items-center gap-x-3 md:flex-row md:flex-wrap">
          <BotaoInstalar />
          <Link
            href="/privacidade"
            className="inline-flex min-h-11 items-center underline decoration-rodape-texto/40 underline-offset-4 transition-colors hover:text-noite-destaque"
          >
            Privacidade
          </Link>
          <span aria-hidden="true" className="hidden md:inline">
            ·
          </span>
          <span>© {ano} AngeleDei</span>
          <span aria-hidden="true" className="hidden md:inline">
            ·
          </span>
          <span
            lang="la"
            className="mt-1 font-serif text-[16px] italic text-noite-destaque md:mt-0"
          >
            Sancti Angeli, orate pro nobis
          </span>
        </div>
      </Container>
    </footer>
  );
}
