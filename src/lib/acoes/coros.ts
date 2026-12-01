"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { lerSessao } from "@/lib/auth/sessao";
import { createClient } from "@/lib/supabase/server";

export type DadosCoro = {
  significado: string;
  missao: string;
  referencias: string;
  frase: string;
  /** "Para saber mais" (Markdown, opcional). */
  descricao_md: string;
  imagem_id: number | null;
};
export type ErrosCoro = Partial<Record<keyof DadosCoro | "geral", string>>;

const LIMITES = {
  significado: 300,
  missao: 2000,
  referencias: 300,
  frase: 160,
  descricao_md: 5000,
} as const;

/** Salva o conteúdo e a imagem de um dos 9 coros; sucesso volta à lista. */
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

  const limpar = (t: unknown) =>
    String(t ?? "")
      .replace(/\r\n/g, "\n")
      .trim();
  const textos = {
    significado: limpar(entrada.significado),
    missao: limpar(entrada.missao),
    // Normaliza "Ef 1,21 ;Cl 1,16" → "Ef 1,21; Cl 1,16".
    referencias: limpar(entrada.referencias)
      .split(";")
      .map((r) => r.trim())
      .filter(Boolean)
      .join("; "),
    frase: limpar(entrada.frase),
    descricao_md: limpar(entrada.descricao_md),
  };
  const imagemId = entrada.imagem_id;

  const erros: ErrosCoro = {};
  if (!Number.isInteger(id) || id < 1 || id > 9) erros.geral = "Coro inválido.";
  for (const [campo, max] of Object.entries(LIMITES) as [
    keyof typeof LIMITES,
    number,
  ][]) {
    if (textos[campo].length > max)
      erros[campo] = `Máximo de ${max.toLocaleString("pt-BR")} caracteres.`;
  }
  if (imagemId !== null && !(Number.isInteger(imagemId) && imagemId > 0))
    erros.imagem_id = "Imagem inválida.";
  if (Object.keys(erros).length) return { ok: false, erros };

  const supabase = await createClient();
  const { error } = await supabase
    .from("coros")
    .update({
      significado: textos.significado || null,
      missao: textos.missao || null,
      referencias: textos.referencias || null,
      frase: textos.frase || null,
      descricao_md: textos.descricao_md || null,
      imagem_id: imagemId,
    })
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
