import { Fragment } from "react";

// Versículo/resposta (Angelus, ladainhas): "V. …" e "R. …" no início da linha.
const VR_RE = /^([VR]\.)(\s+)/;

/**
 * Texto de uma oração com as quebras de linha do banco. Linhas que começam
 * com "V." ou "R." ganham o V./R. em negrito e na cor de destaque.
 * Usar dentro de um elemento com `whitespace-pre-line`.
 */
export function TextoOracao({ texto }: { texto: string }) {
  const linhas = texto.split(/\r?\n/);
  return linhas.map((linha, i) => {
    const m = linha.match(VR_RE);
    return (
      <Fragment key={i}>
        {m ? (
          <>
            <strong className="font-semibold text-destaque">{m[1]}</strong>
            {m[2]}
            {linha.slice(m[0].length)}
          </>
        ) : (
          linha
        )}
        {i < linhas.length - 1 && "\n"}
      </Fragment>
    );
  });
}
