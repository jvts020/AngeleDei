import type { Metadata } from "next";
import Link from "next/link";

const TITULO = "AngeleDei · Os Santos Anjos na fé católica";
const DESCRICAO =
  "Histórias dos santos com seus anjos da guarda, catequese sobre os nove coros e orações aos Santos Anjos.";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: { absolute: TITULO },
    description: DESCRICAO,
    openGraph: {
      title: TITULO,
      description: DESCRICAO,
      siteName: "AngeleDei",
      locale: "pt_BR",
      type: "website",
    },
  };
}

// Home provisória: apenas o hero. As demais seções virão na próxima etapa.
export default function Home() {
  return (
    <section className="relative overflow-hidden bg-noite text-marfim">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-10 h-[34rem] w-[22rem] -translate-x-1/2 rounded-t-full border border-dourado/25 md:h-[40rem] md:w-[28rem]"
      />
      <div className="relative mx-auto flex max-w-3xl flex-col items-center px-4 py-24 text-center md:py-32">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-dourado-claro">
          Os Santos Anjos na fé católica
        </p>
        <h1 className="mt-6 font-serif text-5xl font-semibold leading-tight md:text-7xl">
          Ao seu lado,{" "}
          <em className="font-medium text-dourado-claro">
            desde o primeiro dia.
          </em>
        </h1>
        <p className="mt-6 max-w-xl text-base leading-relaxed text-marfim/80 md:text-lg">
          Conheça os anjos que Deus colocou junto de cada pessoa: as histórias
          dos santos com seus anjos da guarda, a doutrina da Igreja e as orações
          para rezar com eles.
        </p>
        <div className="mt-10 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <Link
            href="/historias"
            className="inline-flex min-h-12 items-center justify-center rounded-full bg-dourado px-7 text-sm font-semibold text-noite-escuro transition-colors hover:bg-dourado-claro"
          >
            Ler as histórias
          </Link>
          <Link
            href="/catequese"
            className="inline-flex min-h-12 items-center justify-center rounded-full border border-marfim/40 px-7 text-sm font-semibold text-marfim transition-colors hover:border-dourado-claro hover:text-dourado-claro"
          >
            Conhecer a catequese
          </Link>
        </div>
      </div>
    </section>
  );
}
