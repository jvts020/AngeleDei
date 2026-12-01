/** Texto da oração para copiar: título, texto e origem. */
export function textoParaCopiar(o: {
  titulo: string;
  texto: string;
  origem: string | null;
}): string {
  return [
    o.titulo,
    "",
    o.texto,
    ...(o.origem ? ["", `— ${o.origem}`] : []),
  ].join("\n");
}
