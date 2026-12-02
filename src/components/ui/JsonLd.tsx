/** Bloco <script type="application/ld+json"> com dados estruturados. */
export function JsonLd({ dados }: { dados: object }) {
  return (
    <script
      type="application/ld+json"
      // "<" escapado para o JSON não fechar a tag <script>.
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(dados).replace(/</g, "\\u003c"),
      }}
    />
  );
}
