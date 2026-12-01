import { cacheLife, cacheTag } from "next/cache";
import { createClient } from "@/lib/supabase/public";
import { hojeSaoPaulo, numeroDoDia } from "./tempo";

export type Oracao = {
  id: number;
  slug: string;
  titulo: string;
  texto: string;
  origem: string | null;
};

/**
 * Oração do dia: alterna entre as orações publicadas, na ordem do campo
 * `ordem`, uma por dia. Revalida a cada hora, então a troca acontece até
 * ~1h depois da meia-noite. Retorna null se não houver oração publicada.
 */
export async function oracaoDoDia(): Promise<Oracao | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("oracoes");

  const { data, error } = await createClient()
    .from("oracoes")
    .select("id, slug, titulo, texto, origem")
    .eq("status", "publicado")
    .order("ordem", { ascending: true, nullsFirst: false })
    .order("id")
    .returns<Oracao[]>();

  if (error) {
    console.error("oracaoDoDia:", error.message);
    return null;
  }
  if (!data || data.length === 0) return null;

  return data[numeroDoDia(hojeSaoPaulo()) % data.length];
}

/** Todas as orações publicadas, na ordem do campo `ordem` (página /oracoes). */
export async function oracoesPublicadas(): Promise<Oracao[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("oracoes");

  const { data, error } = await createClient()
    .from("oracoes")
    .select("id, slug, titulo, texto, origem")
    .eq("status", "publicado")
    .order("ordem", { ascending: true, nullsFirst: false })
    .order("id")
    .returns<Oracao[]>();
  if (error) {
    console.error("oracoesPublicadas:", error.message);
    return [];
  }
  return data ?? [];
}
