// Dados estruturados (schema.org) para buscadores. Os objetos são montados
// aqui e renderizados pelo componente <JsonLd>.
import { SITE_URL, urlAbsoluta } from "@/lib/site";

const NOME = "AngeleDei";

type Objeto = Record<string, unknown>;

/** Quem publica o site; usado em Organization e como publisher dos artigos. */
export function organizacao(): Objeto {
  return {
    "@type": "Organization",
    "@id": `${SITE_URL}/#organizacao`,
    name: NOME,
    url: urlAbsoluta("/"),
    // PNG 180×180 gerado por src/app/apple-icon.tsx.
    logo: urlAbsoluta("/apple-icon"),
  };
}

/** Home: o site e quem o publica. */
export function jsonLdSite(descricao: string): Objeto {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#site`,
        name: NOME,
        alternateName: "AngeleDei · Os Santos Anjos na fé católica",
        url: urlAbsoluta("/"),
        description: descricao,
        inLanguage: "pt-BR",
        publisher: { "@id": `${SITE_URL}/#organizacao` },
      },
      organizacao(),
    ],
  };
}

/** Trilha (Início / Seção / Página) como BreadcrumbList. */
export function trilha(itens: { nome: string; caminho: string }[]): Objeto {
  return {
    "@type": "BreadcrumbList",
    itemListElement: itens.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.nome,
      item: urlAbsoluta(item.caminho),
    })),
  };
}

/** Artigo (história ou lição) com a trilha, num único bloco @graph. */
export function jsonLdArtigo(a: {
  caminho: string;
  titulo: string;
  descricao?: string | null;
  publicado?: string | null;
  modificado?: string | null;
  imagem?: string | null;
  sobre?: Objeto;
  trilha: { nome: string; caminho: string }[];
}): Objeto {
  const url = urlAbsoluta(a.caminho);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        "@id": `${url}#artigo`,
        mainEntityOfPage: url,
        url,
        headline: a.titulo,
        description: a.descricao ?? undefined,
        datePublished: a.publicado ?? undefined,
        dateModified: a.modificado ?? a.publicado ?? undefined,
        inLanguage: "pt-BR",
        image: a.imagem ?? urlAbsoluta("/opengraph-image"),
        about: a.sobre,
        author: organizacao(),
        publisher: organizacao(),
      },
      trilha(a.trilha),
    ],
  };
}

/** Só a trilha (páginas que não são artigos, como uma oração). */
export function jsonLdTrilha(itens: { nome: string; caminho: string }[]) {
  return { "@context": "https://schema.org", ...trilha(itens) };
}

/** /perguntas: todas as perguntas publicadas (respostas em texto puro). */
export function jsonLdFaq(itens: { pergunta: string; resposta: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    inLanguage: "pt-BR",
    mainEntity: itens.map((i) => ({
      "@type": "Question",
      name: i.pergunta,
      acceptedAnswer: { "@type": "Answer", text: i.resposta },
    })),
  };
}

/** /perguntas/[slug]: uma pergunta com a resposta aceita, e a trilha. */
export function jsonLdPergunta(p: {
  caminho: string;
  pergunta: string;
  resposta: string;
  criado?: string | null;
  trilha: { nome: string; caminho: string }[];
}): Objeto {
  const url = urlAbsoluta(p.caminho);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "QAPage",
        "@id": `${url}#pagina`,
        url,
        inLanguage: "pt-BR",
        mainEntity: {
          "@type": "Question",
          name: p.pergunta,
          text: p.pergunta,
          answerCount: 1,
          datePublished: p.criado ?? undefined,
          author: organizacao(),
          acceptedAnswer: {
            "@type": "Answer",
            text: p.resposta,
            url,
            datePublished: p.criado ?? undefined,
            author: organizacao(),
          },
        },
      },
      trilha(p.trilha),
    ],
  };
}
