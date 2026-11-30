import { cacheLife, cacheTag } from "next/cache";
import { createClient } from "@/lib/supabase/public";

export type CatequeseResumo = {
  id: number;
  ordem: number;
  slug: string;
  titulo: string;
  resumo: string | null;
};

/** Lições de catequese publicadas, na ordem do curso. */
export async function catequesesLista(): Promise<CatequeseResumo[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("catequeses");

  const { data, error } = await createClient()
    .from("catequeses")
    .select("id, ordem, slug, titulo, resumo")
    .eq("status", "publicado")
    .order("ordem")
    .returns<CatequeseResumo[]>();

  if (error) {
    console.error("catequesesLista:", error.message);
    return [];
  }
  return data ?? [];
}
