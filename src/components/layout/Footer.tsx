import Link from "next/link";

const LINKS = [
  { href: "/historias", label: "Histórias" },
  { href: "/catequese", label: "Catequese" },
  { href: "/coros", label: "Os nove coros" },
  { href: "/oracoes", label: "Orações" },
  { href: "/calendario", label: "Calendário" },
  { href: "/sobre", label: "Sobre" },
];

export function Footer() {
  return (
    <footer className="bg-noite-escuro text-marfim/80">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 md:grid-cols-[2fr_1fr] md:px-6">
        <div>
          <p className="font-serif text-2xl font-semibold text-marfim">
            AngeleDei
          </p>
          <p className="mt-3 max-w-md text-sm leading-relaxed">
            A existência dos anjos é uma verdade de fé. O conteúdo deste site
            procura estar em comunhão com o Magistério da Igreja, conforme o{" "}
            <cite className="not-italic text-dourado-claro">
              Catecismo da Igreja Católica, §328–336
            </cite>
            .
          </p>
        </div>
        <nav aria-label="Rodapé">
          <ul className="grid grid-cols-2 gap-x-6 text-sm">
            {LINKS.map(({ href, label }) => (
              <li key={href}>
                <Link
                  href={href}
                  className="inline-flex min-h-11 items-center transition-colors hover:text-dourado-claro"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="border-t border-marfim/10">
        <p className="mx-auto max-w-6xl px-4 py-5 text-xs text-marfim/60 md:px-6">
          Sancti Angeli, orate pro nobis.
        </p>
      </div>
    </footer>
  );
}
