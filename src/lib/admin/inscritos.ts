import "server-only";
import { createClient } from "@/lib/supabase/server";

// Inscritos da newsletter (admin; cliente com cookies, sem cache).

export type Inscrito = {
  id: number;
  email: string;
  confirmado: boolean;
  criado_em: string;
  consentimento_em: string | null;
  origem: string | null;
};

export async function listarInscritos(): Promise<Inscrito[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("inscritos")
    .select("id, email, confirmado, criado_em, consentimento_em, origem")
    .order("criado_em", { ascending: false })
    .returns<Inscrito[]>();
  if (error) console.error("listarInscritos:", error.message);
  return data ?? [];
}
