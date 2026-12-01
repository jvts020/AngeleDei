import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";

// Renderiza o Markdown das histórias e catequeses (campo corpo_md).
// Sem HTML cru: tags HTML no texto são descartadas (skipHtml).
// Funciona em Server Components (página pública) e no cliente (prévia do admin).
//
// Corpo em Literata (font-leitura), mais legível em textos longos; títulos,
// citações em destaque e regras decorativas continuam na Cormorant (font-serif).
// Linhas limitadas a ~68 caracteres (max-w-[68ch]).

const componentes: Components = {
  h1: ({ children }) => (
    <h2 className="mb-4 mt-12 font-serif text-[30px] font-semibold leading-tight text-titulo first:mt-0 md:text-[34px]">
      {children}
    </h2>
  ),
  h2: ({ children }) => (
    <h2 className="mb-4 mt-12 font-serif text-[28px] font-semibold leading-tight text-titulo first:mt-0 md:text-[30px]">
      {children}
    </h2>
  ),
  h3: ({ children }) => (
    <h3 className="mb-3 mt-10 font-serif text-[23px] font-semibold leading-snug text-titulo first:mt-0 md:text-[25px]">
      {children}
    </h3>
  ),
  h4: ({ children }) => (
    <h4 className="mb-2 mt-8 text-sm font-semibold uppercase tracking-[2px] text-destaque first:mt-0">
      {children}
    </h4>
  ),
  p: ({ children }) => (
    <p className="my-[1.1em] max-w-[68ch] first:mt-0 last:mb-0">{children}</p>
  ),
  a: ({ href = "", children }) => {
    const externo = /^https?:\/\//.test(href);
    return (
      <a
        href={href}
        {...(externo ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        className="text-destaque underline decoration-destaque/40 underline-offset-4 transition-colors hover:decoration-destaque"
      >
        {children}
      </a>
    );
  },
  blockquote: ({ children }) => (
    // Citação em destaque: Cormorant itálica, maior, com filete dourado.
    <blockquote className="my-10 max-w-[60ch] border-l-2 border-dourado pl-5 font-serif text-[22px] italic leading-[1.45] text-titulo md:pl-8 md:text-[26px] [&>p]:my-3 [&>p]:max-w-none">
      {children}
    </blockquote>
  ),
  ul: ({ children }) => (
    <ul className="my-[1.1em] max-w-[68ch] list-disc space-y-2.5 pl-6 marker:text-destaque">
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol className="my-[1.1em] max-w-[68ch] list-decimal space-y-2.5 pl-6 marker:font-sans marker:text-[0.85em] marker:font-semibold marker:text-destaque">
      {children}
    </ol>
  ),
  li: ({ children }) => (
    <li className="pl-1.5 [&>p]:my-2 [&>ul]:mt-2.5 [&>ol]:mt-2.5">
      {children}
    </li>
  ),
  hr: () => (
    <hr className="mx-auto my-12 w-24 border-0 border-t border-dourado" />
  ),
  strong: ({ children }) => (
    <strong className="font-semibold text-titulo">{children}</strong>
  ),
  em: ({ children }) => <em className="italic">{children}</em>,
  code: ({ children }) => (
    <code className="rounded bg-superficie-alt px-1.5 py-0.5 font-mono text-[0.8em]">
      {children}
    </code>
  ),
  table: ({ children }) => (
    <div className="my-8 overflow-x-auto">
      <table className="w-full border-collapse font-sans text-base">
        {children}
      </table>
    </div>
  ),
  th: ({ children }) => (
    <th className="border-b border-borda px-3 py-2 text-left font-semibold text-titulo">
      {children}
    </th>
  ),
  td: ({ children }) => (
    <td className="border-b border-borda px-3 py-2 align-top">{children}</td>
  ),
  // Imagens no corpo ficam de fora por enquanto (usar o SeletorImagem/capa).
  img: () => null,
};

export function Markdown({
  children,
  className = "",
  compacto = false,
}: {
  children: string;
  className?: string;
  /** Texto menor (ex.: descrições em cards). */
  compacto?: boolean;
}) {
  return (
    <div
      className={`font-leitura leading-[1.7] text-texto ${
        compacto ? "text-[16px] md:text-[17px]" : "text-[18px] md:text-[19px]"
      } ${className}`}
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        skipHtml
        components={componentes}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
