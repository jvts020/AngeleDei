import { cacheLife } from "next/cache";
import { createClient } from "@/lib/supabase/public";

export type Oracao = {
  id: number;
  slug: string;
  titulo: string;
  texto: string;
  origem: string | null;
};

const DIA_MS = 24 * 60 * 60 * 1000;

// Número de dias desde 1970-01-01 no fuso de São Paulo (vira à meia-noite local).
function diaAtualSaoPaulo(agora: Date): number {
  const [ano, mes, dia] = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  })
    .format(agora)
    .split("-")
    .map(Number);
  return Math.floor(Date.UTC(ano, mes - 1, dia) / DIA_MS);
}

/**
 * Oração do dia: alterna entre as orações publicadas, na ordem do campo
 * `ordem`, uma por dia. Revalida a cada hora, então a troca acontece até
 * ~1h depois da meia-noite. Retorna null se não houver oração publicada.
 */
export async function oracaoDoDia(): Promise<Oracao | null> {
  "use cache";
  cacheLife("hours");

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

  return data[diaAtualSaoPaulo(new Date()) % data.length];
}
