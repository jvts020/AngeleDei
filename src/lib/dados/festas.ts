import { cacheLife, cacheTag } from "next/cache";
import { createClient } from "@/lib/supabase/public";
import { hojeSaoPaulo } from "./tempo";

export type Festa = {
  id: number;
  dia: number;
  mes: number;
  titulo: string;
};

export type FestaProxima = Festa & { proxima: boolean };

/**
 * Festas ordenadas pela próxima ocorrência a partir de hoje (São Paulo).
 * A primeira da lista vem marcada como `proxima`. Festa de hoje conta como próxima.
 */
export async function proximasFestas(): Promise<FestaProxima[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("festas");

  const { data, error } = await createClient()
    .from("festas")
    .select("id, dia, mes, titulo")
    .returns<Festa[]>();

  if (error) {
    console.error("proximasFestas:", error.message);
    return [];
  }
  if (!data || data.length === 0) return [];

  const hoje = hojeSaoPaulo();
  const chaveHoje = hoje.mes * 100 + hoje.dia;
  // Festas que ainda vão acontecer este ano vêm antes das do ano que vem.
  const posicao = (f: Festa) => {
    const chave = f.mes * 100 + f.dia;
    return chave >= chaveHoje ? chave : chave + 10_000;
  };

  return [...data]
    .sort((a, b) => posicao(a) - posicao(b) || a.id - b.id)
    .map((f, i) => ({ ...f, proxima: i === 0 }));
}
