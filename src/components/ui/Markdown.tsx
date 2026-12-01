import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";

// Renderiza o Markdown das histórias e catequeses (campo corpo_md).
// Sem HTML cru: tags HTML no texto são descartadas (skipHtml).
// Funciona em Server Components (página pública) e no cliente (prévia do admin).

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
  p: ({ children }) => <p className="my-5 first:mt-0 last:mb-0">{children}</p>,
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
    <blockquote className="my-8 border-l-2 border-dourado pl-5 italic text-texto-suave md:pl-6 [&>p]:my-3">
      {children}
    </blockquote>
  ),
  ul: ({ children }) => (
    <ul className="my-5 list-disc space-y-2 pl-6 marker:text-dourado">
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol className="my-5 list-decimal space-y-2 pl-6 marker:font-sans marker:text-sm marker:text-destaque">
      {children}
    </ol>
  ),
  li: ({ children }) => <li className="pl-1">{children}</li>,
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
      className={`font-serif leading-relaxed text-texto ${
        compacto ? "text-[17px] md:text-[18px]" : "text-[20px] md:text-[22px]"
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
