// Slug para endereços e nomes de arquivo: minúsculas, sem acentos, palavras
// separadas por hífen. Ex.: "São Pio de Pietrelcina" → "sao-pio-de-pietrelcina".

export const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function slugify(texto: string, max = 80): string {
  return texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, max)
    .replace(/-+$/g, "");
}
