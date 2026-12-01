import { cacheLife, cacheTag } from "next/cache";
import { createClient } from "@/lib/supabase/public";
import { diasAte, hojeSaoPaulo } from "./tempo";

export type Festa = {
  id: number;
  dia: number;
  mes: number;
  titulo: string;
  descricao: string | null;
};

export type FestaProxima = Festa & {
  /** Primeira da lista (a próxima a acontecer; hoje conta). */
  proxima: boolean;
  /** Dias até a próxima ocorrência (0 = hoje), no fuso de São Paulo. */
  diasFaltando: number;
};

/**
 * Festas ordenadas pela próxima ocorrência a partir de hoje (São Paulo).
 * Revalida a cada hora: "faltam N dias" pode levar até ~1h para virar
 * depois da meia-noite.
 */
export async function proximasFestas(): Promise<FestaProxima[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("festas");

  const { data, error } = await createClient()
    .from("festas")
    .select("id, dia, mes, titulo, descricao")
    .returns<Festa[]>();

  if (error) {
    console.error("proximasFestas:", error.message);
    return [];
  }
  if (!data || data.length === 0) return [];

  const hoje = hojeSaoPaulo();
  return data
    .map((f) => ({ ...f, diasFaltando: diasAte(f.dia, f.mes, hoje) }))
    .sort((a, b) => a.diasFaltando - b.diasFaltando || a.id - b.id)
    .map((f, i) => ({ ...f, proxima: i === 0 }));
}
