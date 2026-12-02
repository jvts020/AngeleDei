import { ViewTransition, type ReactNode } from "react";

/**
 * Crossfade do conteúdo entre páginas (classe "pagina" em globals.css).
 *
 * Só anima navegações com o tipo "pagina" (o Link de @/components/ui/Link
 * marca todas). Assim nada anima na carga inicial: com uma <ViewTransition>
 * ativa no HTML do servidor, o React revelava os <Suspense> (loading.tsx)
 * com startViewTransition, o esqueleto aparecia antes do conteúdo e
 * empurrava o rodapé (CLS). E não há troca de estado depois da hidratação,
 * que custava ~250ms de bloqueio na lição (Lighthouse mobile).
 */
export function TransicaoPagina({ children }: { children: ReactNode }) {
  return (
    <ViewTransition
      default="none"
      update={{ pagina: "pagina", default: "none" }}
    >
      <div className="flex flex-1 flex-col">{children}</div>
    </ViewTransition>
  );
}
