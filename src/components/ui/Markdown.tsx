import ReactMarkdown from "react-markdown";
import type { ReactNode } from "react";
import { classeCorpo, componentes, PLUGINS } from "./markdown/componentes";
import { MarkdownLicao } from "./markdown/Licao";

// Renderiza o Markdown das histórias e catequeses (campo corpo_md).
// Sem HTML cru: tags HTML no texto são descartadas (skipHtml).
// Funciona em Server Components (página pública) e no cliente (prévia do admin).
//
// Corpo em Literata (font-leitura), mais legível em textos longos; títulos,
// citações em destaque e regras decorativas continuam na Cormorant (font-serif).
// Linhas limitadas a ~68 caracteres (max-w-[68ch]).
//
// variante="licao" (catequese): seções numeradas, "Para guardar",
// "Para refletir", "Para rezar", referências discretas e inserções por
// marcador <!-- nome --> (ver markdown/Licao.tsx).

export function Markdown({
  children,
  className = "",
  compacto = false,
  variante = "padrao",
  insercoes,
}: {
  children: string;
  className?: string;
  /** Texto menor (ex.: descrições em cards). */
  compacto?: boolean;
  variante?: "padrao" | "licao";
  /** Só na variante "licao": blocos inseridos no lugar de <!-- nome -->. */
  insercoes?: Record<string, ReactNode>;
}) {
  if (variante === "licao") {
    return (
      <MarkdownLicao className={className} insercoes={insercoes}>
        {children}
      </MarkdownLicao>
    );
  }
  return (
    <div className={`${classeCorpo(compacto)} ${className}`}>
      <ReactMarkdown remarkPlugins={PLUGINS} skipHtml components={componentes}>
        {children}
      </ReactMarkdown>
    </div>
  );
}
