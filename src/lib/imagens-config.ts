// Regras de imagens compartilhadas entre cliente (formulários) e servidor
// (Server Actions). Sem dependências de servidor.

export const BUCKET_IMAGENS = "imagens";

export const PASTAS = [
  "home",
  "coros",
  "arcanjos",
  "historias",
  "santos",
  "catequese",
] as const;
export type Pasta = (typeof PASTAS)[number];

export const LADO_MAXIMO = 2560; // px no maior lado, após redimensionar
export const QUALIDADE = 0.85;

/** Chave de posição fixa: minúsculas, números e hífen (ex.: hero-home). */
export const CHAVE_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const CHAVE_MAX = 60;

/** Caminho gerado pelo envio: "<pasta>/<nome>-<sufixo>.webp|jpg". */
export const CAMINHO_RE = /^[a-z0-9-]+\/[a-z0-9-]+\.(?:webp|jpg)$/;

/** Primeira parte do caminho no bucket, ex.: "coros/x.webp" → "coros". */
export function pastaDoCaminho(caminho: string): string {
  const i = caminho.indexOf("/");
  return i > 0 ? caminho.slice(0, i) : "";
}
