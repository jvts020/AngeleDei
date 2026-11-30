// Rodapé escuro nos dois temas: usa os tokens fixos noite-escuro e rodape-*.
export function Footer() {
  return (
    <footer className="bg-noite-escuro px-5 py-14 text-rodape-texto lg:px-8">
      <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-6 text-sm">
        <span className="font-serif text-[22px] text-rodape-titulo">
          AngeleDei
        </span>
        <span>
          Conteúdo em comunhão com o Catecismo da Igreja Católica (§328–336)
        </span>
      </div>
    </footer>
  );
}
