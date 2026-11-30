"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { contarHistoriasDoSanto } from "@/lib/admin/santos";
import { lerSessao } from "@/lib/auth/sessao";
import { SLUG_RE } from "@/lib/slug";
import { createClient } from "@/lib/supabase/server";

export type DadosSanto = {
  nome: string;
  slug: string;
  resumo: string;
  nascimento: string;
  morte: string;
  canonizacao: string;
  festa: string;
  retrato_id: number | null;
};

export type ErrosSanto = Partial<Record<keyof DadosSanto | "geral", string>>;
export type ResultadoSanto = { ok: false; erros: ErrosSanto };

const SEM_PERMISSAO: ResultadoSanto = {
  ok: false,
  erros: {
    geral: "Sua sessão expirou ou você não tem permissão. Entre de novo.",
  },
};

// Santos aparecem embutidos nas histórias (nome e retrato).
function invalidar() {
  updateTag("santos");
  updateTag("historias");
}

const LIMITES = {
  nome: 120,
  slug: 80,
  resumo: 2000,
  nascimento: 120,
  morte: 120,
  canonizacao: 120,
  festa: 120,
} as const;

type Valido = { dados: Record<string, string | number | null> };

function validar(entrada: DadosSanto): Valido | ResultadoSanto {
  const t = (v: unknown) => String(v ?? "").trim();
  const v = {
    nome: t(entrada.nome),
    slug: t(entrada.slug).toLowerCase(),
    resumo: t(entrada.resumo),
    nascimento: t(entrada.nascimento),
    morte: t(entrada.morte),
    canonizacao: t(entrada.canonizacao),
    festa: t(entrada.festa),
  };

  const erros: ErrosSanto = {};
  if (!v.nome) erros.nome = "Informe o nome do santo.";
  if (!v.slug) erros.slug = "Informe o endereço (slug).";
  else if (!SLUG_RE.test(v.slug))
    erros.slug = "Use só letras minúsculas, números e hífen (ex.: sao-pio).";
  for (const [campo, max] of Object.entries(LIMITES) as [
    keyof typeof LIMITES,
    number,
  ][]) {
    if (v[campo].length > max) erros[campo] ??= `Máximo de ${max} caracteres.`;
  }

  const retrato = entrada.retrato_id;
  if (retrato !== null && !(Number.isInteger(retrato) && retrato > 0)) {
    erros.retrato_id = "Retrato inválido.";
  }

  if (Object.keys(erros).length) return { ok: false, erros };
  return {
    dados: {
      nome: v.nome,
      slug: v.slug,
      resumo: v.resumo || null,
      nascimento: v.nascimento || null,
      morte: v.morte || null,
      canonizacao: v.canonizacao || null,
      festa: v.festa || null,
      retrato_id: retrato,
    },
  };
}

/** Cria (id = null) ou atualiza um santo. Sucesso: volta à lista com aviso. */
export async function salvarSanto(
  id: number | null,
  entrada: DadosSanto,
): Promise<ResultadoSanto> {
  if ((await lerSessao()).estado !== "ok") return SEM_PERMISSAO;

  const v = validar(entrada);
  if ("ok" in v) return v;

  const supabase = await createClient();
  const { error } = id
    ? await supabase.from("santos").update(v.dados).eq("id", id)
    : await supabase.from("santos").insert(v.dados);

  if (error) {
    if (error.code === "23505") {
      return {
        ok: false,
        erros: { slug: "Já existe um santo com este endereço." },
      };
    }
    if (error.code === "23503") {
      return {
        ok: false,
        erros: { retrato_id: "A imagem escolhida não existe mais." },
      };
    }
    console.error("salvarSanto:", error.code, error.message);
    return {
      ok: false,
      erros: { geral: "Não foi possível salvar. Tente de novo." },
    };
  }

  invalidar();
  redirect("/admin/santos?aviso=salvo");
}

/** Histórias ligadas (para o diálogo de exclusão, com dados frescos). */
export async function historiasDoSanto(id: number): Promise<number | null> {
  if ((await lerSessao()).estado !== "ok") return null;
  return contarHistoriasDoSanto(id);
}

/** Exclui o santo; as histórias ligadas ficam sem santo (FK on delete set null). */
export async function excluirSanto(
  id: number,
): Promise<{ ok: false; erro: string }> {
  if ((await lerSessao()).estado !== "ok") {
    return { ok: false, erro: SEM_PERMISSAO.erros.geral! };
  }
  const supabase = await createClient();
  const { error } = await supabase.from("santos").delete().eq("id", id);
  if (error) {
    console.error("excluirSanto:", error.message);
    return { ok: false, erro: "Não foi possível excluir o santo." };
  }
  invalidar();
  redirect("/admin/santos?aviso=excluido");
}
