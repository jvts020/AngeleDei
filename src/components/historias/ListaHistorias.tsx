import Link from "@/components/ui/Link";
import { Eyebrow } from "@/components/home/Secao";
import { Container } from "@/components/ui/Container";
import { Busca } from "@/components/ui/Busca";
import { RevelarAoRolar } from "@/components/ui/RevelarAoRolar";
import { itemBusca, OCULTAR_NA_BUSCA } from "@/lib/busca";
import type { HistoriaResumo, Tag } from "@/lib/dados/historias";
import { atraso, REVELAR } from "@/lib/revelar";
import { CardHistoria } from "./CardHistoria";

const SIZES_LISTA =
  "(min-width: 1240px) 275px, (min-width: 1024px) 30vw, (min-width: 768px) 45vw, 50vw";

function Chip({
  href,
  ativo,
  children,
}: {
  href: string;
  ativo: boolean;
  children: string;
}) {
  return (
    <Link
      href={href}
      aria-current={ativo ? "page" : undefined}
      className={`inline-flex min-h-11 items-center rounded-full px-4 text-sm font-medium transition-colors ${
        ativo
          ? "bg-titulo text-superficie"
          : "border border-borda text-texto hover:border-destaque hover:text-destaque"
      }`}
    >
      {children}
    </Link>
  );
}

/** Página /historias e /historias/tema/[tag]: cabeçalho, chips de tema e grade. */
export function ListaHistorias({
  historias,
  tags,
  tagAtiva = null,
}: {
  historias: HistoriaResumo[];
  tags: Tag[];
  tagAtiva?: Tag | null;
}) {
  return (
    <div data-busca-raiz className="py-12 md:py-20">
      <RevelarAoRolar />
      <Container>
        <header className="max-w-[720px]">
          <div className="anim-entrada">
            <Eyebrow>Histórias</Eyebrow>
          </div>
          <h1 className="anim-entrada [--i:1] mt-2 font-serif text-[40px] font-semibold leading-[1.06] text-titulo md:text-[56px]">
            Os santos e seus anjos da guarda
          </h1>
          <p className="anim-entrada [--i:2] mt-4 text-[17px] leading-relaxed text-texto-suave md:text-[19px]">
            Relatos de santos que viveram em amizade com o seu anjo da guarda,
            contados com base em fontes e em comunhão com o Magistério.
          </p>
        </header>

        {tags.length > 0 && (
          <nav
            aria-label="Filtrar por tema"
            className="anim-entrada [--i:3] mt-8"
          >
            <ul className="flex flex-wrap gap-2">
              <li>
                <Chip href="/historias" ativo={!tagAtiva}>
                  Todas
                </Chip>
              </li>
              {tags.map((t) => (
                <li key={t.slug}>
                  <Chip
                    href={`/historias/tema/${t.slug}`}
                    ativo={tagAtiva?.slug === t.slug}
                  >
                    {t.nome}
                  </Chip>
                </li>
              ))}
            </ul>
          </nav>
        )}

        {historias.length > 1 && (
          <Busca
            rotulo="Buscar histórias"
            placeholder="Buscar por santo, título ou assunto"
            singular="história"
            plural="histórias"
            className="anim-entrada [--i:3] mt-8"
          />
        )}

        <p
          {...OCULTAR_NA_BUSCA}
          role="status"
          className={`${historias.length > 1 ? "mt-4" : "mt-8"} text-sm text-texto-suave`}
        >
          {historias.length === 0
            ? "Nenhuma história publicada ainda."
            : `${historias.length} ${historias.length === 1 ? "história" : "histórias"}${
                tagAtiva ? ` com o tema “${tagAtiva.nome}”` : ""
              }`}
        </p>

        <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-[repeat(auto-fill,minmax(260px,1fr))] md:gap-x-7 md:gap-y-12">
          {historias.map((h, i) => (
            <li
              key={h.id}
              {...REVELAR}
              {...itemBusca(
                h.titulo,
                h.resumo,
                h.santo?.nome,
                ...(h.temas ?? []).map((t) => t.nome),
              )}
              style={atraso((i % 4) + 1)}
            >
              {/* Os dois primeiros ficam acima da dobra (LCP). */}
              <CardHistoria
                historia={h}
                nivel="h2"
                sizes={SIZES_LISTA}
                prioritaria={i < 2}
              />
            </li>
          ))}
        </ul>
      </Container>
    </div>
  );
}
