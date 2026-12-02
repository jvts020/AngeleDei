"use server";

import { lerSessao } from "@/lib/auth/sessao";
import { createClient } from "@/lib/supabase/server";

/** Exclui um inscrito. Devolve uma mensagem de erro ou nada (sucesso). */
export async function excluirInscrito(id: number): Promise<string | void> {
  if ((await lerSessao()).estado !== "ok")
    return "Sua sessão expirou ou você não tem permissão. Entre de novo.";
  const supabase = await createClient();
  // .select(): sem a política de exclusão no RLS, o delete não dá erro, só
  // não apaga nada; assim dá para avisar em vez de fingir sucesso.
  const { data, error } = await supabase
    .from("inscritos")
    .delete()
    .eq("id", id)
    .select("id");
  if (error) {
    console.error("excluirInscrito:", error.message);
    return "Não foi possível excluir o inscrito.";
  }
  if (!data?.length)
    return "Nada foi excluído. Verifique se a política de exclusão (migration 20261202200000) foi aplicada.";
}
