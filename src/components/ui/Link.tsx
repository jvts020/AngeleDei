import NextLink from "next/link";
import type { ComponentProps } from "react";

// Tipo de transição das navegações do site: a <ViewTransition> do layout
// (TransicaoPagina) só faz o crossfade quando a navegação traz este tipo.
const TIPOS = ["pagina"];

/**
 * next/link com o tipo de transição "pagina". Usar no site público no lugar
 * de next/link (o admin usa o next/link direto, sem transição).
 */
export default function Link(props: ComponentProps<typeof NextLink>) {
  return <NextLink transitionTypes={TIPOS} {...props} />;
}
