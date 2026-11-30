import { cacheLife, cacheTag } from "next/cache";
import { createClient } from "@/lib/supabase/public";

// Linha da tabela public.imagens (supabase/migrations/20261130150000_imagens.sql).
export type Imagem = {
  id: number;
  storage_path: string;
  alt: string;
  titulo: string | null;
  chave: string | null;
  largura: number | null;
  altura: number | null;
  credito: string | null;
};

export const COLUNAS_IMAGEM =
  "id, storage_path, alt, titulo, chave, largura, altura, credito";

const BUCKET = "imagens";

// URL pública do arquivo no bucket. Não faz requisição: só monta a URL.
export function urlImagem(storagePath: string): string {
  return createClient().storage.from(BUCKET).getPublicUrl(storagePath).data
    .publicUrl;
}

// Imagem de posição fixa no site (ex.: "hero-home"); null se não existir.
export async function imagemPorChave(chave: string): Promise<Imagem | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("imagens");

  const { data, error } = await createClient()
    .from("imagens")
    .select(COLUNAS_IMAGEM)
    .eq("chave", chave)
    .maybeSingle<Imagem>();

  if (error) {
    console.error(`imagemPorChave("${chave}"):`, error.message);
    return null;
  }
  return data;
}
