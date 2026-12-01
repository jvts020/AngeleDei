"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { lerSessao } from "@/lib/auth/sessao";
import { createClient } from "@/lib/supabase/server";

export type DadosCoro = { descricao_md: string; imagem_id: number | null };
export type ErrosCoro = Partial<Record<keyof DadosCoro | "geral", string>>;

/** Salva descrição e imagem de um dos 9 coros; sucesso volta à lista. */
export async function salvarCoro(
  id: number,
  entrada: DadosCoro,
): Promise<{ ok: false; erros: ErrosCoro }> {
  if ((await lerSessao()).estado !== "ok") {
    return {
      ok: false,
      erros: {
        geral: "Sua sessão expirou ou você não tem permissão. Entre de novo.",
      },
    };
  }

  const descricao = String(entrada.descricao_md ?? "")
    .replace(/\r\n/g, "\n")
    .trim();
  const imagemId = entrada.imagem_id;
  const erros: ErrosCoro = {};
  if (!Number.isInteger(id) || id < 1 || id > 9) erros.geral = "Coro inválido.";
  if (descricao.length > 5000)
    erros.descricao_md = "Máximo de 5.000 caracteres.";
  if (imagemId !== null && !(Number.isInteger(imagemId) && imagemId > 0))
    erros.imagem_id = "Imagem inválida.";
  if (Object.keys(erros).length) return { ok: false, erros };

  const supabase = await createClient();
  const { error } = await supabase
    .from("coros")
    .update({ descricao_md: descricao || null, imagem_id: imagemId })
    .eq("id", id);
  if (error) {
    if (error.code === "23503")
      return {
        ok: false,
        erros: { imagem_id: "A imagem escolhida não existe mais." },
      };
    console.error("salvarCoro:", error.code, error.message);
    return {
      ok: false,
      erros: { geral: "Não foi possível salvar. Tente de novo." },
    };
  }

  // Coros aparecem na home, em /coros e na lição "Os nove coros".
  updateTag("coros");
  redirect("/admin/coros?aviso=salvo");
}
