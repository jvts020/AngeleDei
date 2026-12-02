import Link from "@/components/ui/Link";
import { Container } from "@/components/ui/Container";

// Rodapé escuro nos dois temas: usa os tokens fixos noite-escuro e rodape-*.
export function Footer() {
  return (
    <footer className="border-t border-borda bg-noite-escuro py-14 text-rodape-texto">
      <Container className="flex flex-wrap items-center justify-between gap-6 text-sm">
        <span className="font-serif text-[22px] text-rodape-titulo">
          AngeleDei
        </span>
        <span className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <span>
            Conteúdo em comunhão com o Catecismo da Igreja Católica (§328–336)
          </span>
          <Link
            href="/privacidade"
            className="inline-flex min-h-11 items-center underline decoration-rodape-texto/40 underline-offset-4 transition-colors hover:text-rodape-titulo hover:decoration-rodape-titulo"
          >
            Privacidade
          </Link>
        </span>
      </Container>
    </footer>
  );
}
