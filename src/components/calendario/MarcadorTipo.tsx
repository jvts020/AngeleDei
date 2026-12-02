import type { TipoFesta } from "@/lib/festas-regras";

/**
 * Marcador visual do tipo de data (decorativo; o tipo também vai em texto):
 * festa = círculo dourado cheio, santo = contorno dourado, devoção = ponto.
 */
export function MarcadorTipo({
  tipo,
  className = "",
}: {
  tipo: TipoFesta;
  className?: string;
}) {
  const forma =
    tipo === "festa"
      ? "h-2.5 w-2.5 bg-dourado"
      : tipo === "santo"
        ? "h-2.5 w-2.5 border-[1.5px] border-dourado"
        : "h-1.5 w-1.5 bg-dourado";
  return (
    <span
      aria-hidden="true"
      className={`inline-flex h-2.5 w-2.5 shrink-0 items-center justify-center ${className}`}
    >
      <span className={`block rounded-full ${forma}`} />
    </span>
  );
}
