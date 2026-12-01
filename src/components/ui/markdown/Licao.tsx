import { Fragment, type ReactNode } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import { classeCorpo, componentes, PLUGINS } from "./componentes";

// Variante "licao" do Markdown (catequese): o texto é dividido pelos títulos
// "## …" e cada seção ganha um ritmo visual próprio. O conteúdo no banco não
// muda — tudo é feito na renderização.

// ---------------------------------------------------------------------------
// Referências: "(CIC 330)", "(I, q. 50, a. 4)", "(Is 6,2-3)", "(cf. Dn 10,13)",
// "(CIC 331; Cl 1,16)". Parêntese que começa com sigla do Catecismo/Suma,
// "I," / "I-II" (partes da Suma) ou abreviação bíblica + número.
const REF_RE =
  /(\((?:cf\.\s)?(?:CIC|STh|I{1,3},|I-II|II-II|[1-3]?[A-Z][a-z]{0,3}\s?\d)[^()]{0,80}\))/g;

function marcarReferencias(no: ReactNode): ReactNode {
  if (typeof no === "string") {
    const partes = no.split(REF_RE);
    if (partes.length === 1) return no;
    return partes.map((parte, i) =>
      i % 2 === 1 ? (
        <span
          key={i}
          className="whitespace-nowrap text-[0.86em] text-texto-suave"
        >
          {parte}
        </span>
      ) : (
        parte
      ),
    );
  }
  if (Array.isArray(no)) {
    return no.map((filho, i) => (
      <Fragment key={i}>{marcarReferencias(filho)}</Fragment>
    ));
  }
  return no;
}

const componentesLicao: Components = {
  ...componentes,
  p: ({ children }) => (
    <p className="my-[1.1em] max-w-[68ch] first:mt-0 last:mb-0">
      {marcarReferencias(children)}
    </p>
  ),
  li: ({ children }) => (
    <li className="pl-1.5 [&>p]:my-2 [&>ol]:mt-2.5 [&>ul]:mt-2.5">
      {marcarReferencias(children)}
    </li>
  ),
};

// "Para guardar": marcadores dourados (decorativos) e itens mais próximos.
const componentesGuardar: Components = {
  ...componentesLicao,
  ul: ({ children }) => (
    <ul className="mt-4 flex max-w-[68ch] list-disc flex-col gap-2.5 pl-6 marker:text-dourado">
      {children}
    </ul>
  ),
};

// "Para refletir": cada item da lista numerada vira um card, numerado por
// contador CSS ("01", "02"…).
const componentesRefletir: Components = {
  ...componentesLicao,
  ol: ({ children }) => (
    <ol className="mt-5 flex list-none flex-col gap-3 pl-0 [counter-reset:pergunta]">
      {children}
    </ol>
  ),
  li: ({ children }) => (
    <li className="flex gap-4 rounded-xl border border-borda bg-superficie p-5 [counter-increment:pergunta] before:min-w-7 before:font-serif before:text-[22px] before:[font-variant-numeric:lining-nums] before:leading-[1.2] before:text-destaque before:content-[counter(pergunta,decimal-leading-zero)] md:p-6">
      <div className="min-w-0">{marcarReferencias(children)}</div>
    </li>
  ),
};

// "Para rezar": cartão compacto — frase curta em fonte de leitura e link
// (normalmente para /oracoes) em destaque, com seta.
const componentesRezar: Components = {
  ...componentes,
  p: ({ children }) => (
    <p className="my-2 max-w-[68ch] font-leitura text-[17px] leading-[1.7] text-texto first:mt-0 last:mb-0">
      {children}
    </p>
  ),
  a: ({ href = "", children }) => {
    const externo = /^https?:\/\//.test(href);
    return (
      <a
        href={href}
        {...(externo ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        className="group/link whitespace-nowrap font-medium text-destaque underline decoration-destaque/40 underline-offset-4 transition-colors hover:decoration-destaque"
      >
        {children}
        <span
          aria-hidden="true"
          className="ml-1 inline-block no-underline transition-transform motion-safe:group-hover/link:translate-x-0.5"
        >
          →
        </span>
      </a>
    );
  },
};

// ---------------------------------------------------------------------------

type Secao = { titulo: string | null; corpo: string };

/** Divide pelos títulos "## …" (fora de blocos de código). */
function dividirSecoes(md: string): Secao[] {
  const secoes: Secao[] = [{ titulo: null, corpo: "" }];
  let emCodigo = false;
  for (const linha of md.split(/\r?\n/)) {
    if (/^\s*```/.test(linha)) emCodigo = !emCodigo;
    const m = !emCodigo && linha.match(/^##\s+(.+?)\s*#*\s*$/);
    if (m) secoes.push({ titulo: m[1], corpo: "" });
    else secoes[secoes.length - 1].corpo += `${linha}\n`;
  }
  return secoes.filter((s) => s.titulo !== null || s.corpo.trim());
}

const normalizar = (t: string) =>
  t.normalize("NFD").replace(/[̀-ͯ]/g, "").trim().toLowerCase();

function Md({
  children,
  comp = componentesLicao,
}: {
  children: string;
  comp?: Components;
}) {
  return (
    <ReactMarkdown remarkPlugins={PLUGINS} skipHtml components={comp}>
      {children}
    </ReactMarkdown>
  );
}

const TITULO_SECAO =
  "font-serif text-[28px] font-semibold leading-tight text-titulo md:text-[32px]";
const SEPARACAO = "mt-14 border-t border-borda pt-10 md:mt-16 md:pt-12";

function RenderSecao({ secao, primeira }: { secao: Secao; primeira: boolean }) {
  const { titulo, corpo } = secao;
  if (titulo === null) return <Md>{corpo}</Md>;

  const chave = normalizar(titulo);

  if (chave === "para guardar") {
    return (
      <section className="mt-14 rounded-r-xl border-l-2 border-dourado bg-superficie-alt px-6 py-7 md:mt-16 md:px-8">
        <h2 className="flex items-center gap-2.5 font-serif text-[24px] font-semibold text-titulo md:text-[26px]">
          <svg
            aria-hidden="true"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="text-destaque"
          >
            <path d="M6 3h12v18l-6-4-6 4z" />
          </svg>
          {titulo}
        </h2>
        <Md comp={componentesGuardar}>{corpo}</Md>
      </section>
    );
  }

  if (chave === "para refletir") {
    return (
      <section className="mt-14 md:mt-16">
        <h2 className={TITULO_SECAO}>{titulo}</h2>
        <Md comp={componentesRefletir}>{corpo}</Md>
      </section>
    );
  }

  if (chave === "para rezar") {
    // Cartão compacto: a oração completa fica em /oracoes.
    return (
      <section className="mt-14 rounded-xl border border-borda bg-superficie-alt px-5 py-5 md:mt-16 md:px-7 md:py-6">
        <h2 className="font-serif text-[22px] font-semibold leading-tight text-titulo md:text-[24px]">
          {titulo}
        </h2>
        <div className="mt-2">
          <Md comp={componentesRezar}>{corpo}</Md>
        </div>
      </section>
    );
  }

  // Seção numerada ("1. Título"): número decorativo acima do título.
  const numerada = titulo.match(/^(\d{1,2})[.)]\s+(.+)$/);
  return (
    <section className={primeira ? "mt-2" : SEPARACAO}>
      {numerada && (
        <p
          aria-hidden="true"
          className="font-serif text-[17px] font-semibold tracking-[2px] text-destaque"
        >
          {numerada[1].padStart(2, "0")}
        </p>
      )}
      <h2 className={`${numerada ? "mt-1" : ""} mb-5 ${TITULO_SECAO}`}>
        {numerada ? numerada[2] : titulo}
      </h2>
      <Md>{corpo}</Md>
    </section>
  );
}

function Secoes({ md }: { md: string }) {
  const secoes = dividirSecoes(md);
  const primeiraComTitulo = secoes.findIndex((s) => s.titulo !== null);
  return secoes.map((s, i) => (
    <RenderSecao
      key={i}
      secao={s}
      primeira={i === primeiraComTitulo && i === 0}
    />
  ));
}

const MARCADOR_RE = /<!--\s*([a-z0-9-]+)\s*-->/g;

export function MarkdownLicao({
  children,
  className = "",
  insercoes = {},
}: {
  children: string;
  className?: string;
  insercoes?: Record<string, ReactNode>;
}) {
  // Separa nos marcadores <!-- nome --> que têm inserção; os demais somem.
  const pedacos = children.split(MARCADOR_RE);
  return (
    <div className={`${classeCorpo()} ${className}`}>
      {pedacos.map((pedaco, i) =>
        i % 2 === 1 ? (
          insercoes[pedaco] ? (
            <div key={i} className="mt-14 md:mt-16">
              {insercoes[pedaco]}
            </div>
          ) : null
        ) : (
          <Secoes key={i} md={pedaco} />
        ),
      )}
    </div>
  );
}

/** A lição contém o marcador <!-- nome -->? */
export function temMarcador(md: string, nome: string): boolean {
  return new RegExp(`<!--\\s*${nome}\\s*-->`).test(md);
}
