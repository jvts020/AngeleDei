import Link from "next/link";
import { Container } from "@/components/ui/Container";

// Rodapé escuro nos dois temas: usa os tokens fixos noite-escuro e rodape-*.
export function Footer() {
  return (
    <footer className="border-t border-borda bg-noite-escuro py-14 text-rodape-texto">
      <Container className="flex flex-wrap items-center justify-between gap-6 text-sm">
        <span className="font-serif text-[22px] text-rodape-titulo">
          AngeleDei
        </span>
        <span>
          Conteúdo em comunhão com o Catecismo da Igreja Católica (§328–336)
        </span>
      </Container>
      {/* Acesso discreto da equipe editorial (o /login não é indexado). */}
      <Container className="mt-4 flex justify-end">
        <Link
          href="/login"
          rel="nofollow"
          className="inline-flex min-h-11 items-center text-xs text-rodape-texto underline-offset-4 transition-colors hover:text-rodape-titulo hover:underline"
        >
          Área da equipe
        </Link>
      </Container>
    </footer>
  );
}
