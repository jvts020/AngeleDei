"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { lerSessao } from "@/lib/auth/sessao";
import {
  ORDEM_MAX,
  RESUMO_MAX_CATEQUESE,
  pendenciasCatequese,
} from "@/lib/catequese-regras";
import type { Status } from "@/lib/historias-regras";
import { SLUG_RE } from "@/lib/slug";
import { createClient } from "@/lib/supabase/server";

export type DadosCatequese = {
  ordem: number;
  titulo: string;
  slug: string;
  resumo: string;
  corpo_md: string;
  referencias_cic: string;
  fontes: string;
  status: Status;
  capa_id: number | null;
};

export type ErrosCatequese = Partial<
  Record<keyof DadosCatequese | "geral" | "publicar", string>
>;

export type ResultadoCatequese =
  | { ok: true; id: number; slug: string; status: Status; salvoEm: string }
  | { ok: false; erros: ErrosCatequese };

const MSG_SEM_PERMISSAO =
  "Sua sessão expirou ou você não tem permissão. Entre de novo.";

function invalidar() {
  updateTag("catequeses");
}

const LIMITES = {
  titulo: 200,
  slug: 100,
  resumo: RESUMO_MAX_CATEQUESE,
  referencias_cic: 300,
  fontes: 4000,
  corpo_md: 200_000,
} as const;

function validar(e: DadosCatequese): ErrosCatequese {
  const erros: ErrosCatequese = {};
  if (!Number.isInteger(e.ordem) || e.ordem < 1 || e.ordem > ORDEM_MAX) {
    erros.ordem = `Use um número inteiro de 1 a ${ORDEM_MAX}.`;
  }
  if (!e.titulo) erros.titulo = "Informe o título.";
  if (!e.slug) erros.slug = "Informe o endereço (slug).";
  else if (!SLUG_RE.test(e.slug))
    erros.slug = "Use só letras minúsculas, números e hífen.";
  for (const [campo, max] of Object.entries(LIMITES) as [
    keyof typeof LIMITES,
    number,
  ][]) {
    if (e[campo].length > max)
      erros[campo] ??= `Máximo de ${max.toLocaleString("pt-BR")} caracteres.`;
  }
  if (e.status !== "rascunho" && e.status !== "publicado")
    erros.status = "Status inválido.";
  if (e.capa_id !== null && !(Number.isInteger(e.capa_id) && e.capa_id > 0)) {
    erros.capa_id = "Capa inválida.";
  }
  if (e.status === "publicado") {
    const falta = pendenciasCatequese(e);
    if (falta.length)
      erros.publicar = `Para publicar, falta: ${falta.join(", ")}.`;
  }
  return erros;
}

/** Cria (id = null) ou atualiza uma lição de catequese. */
export async function salvarCatequese(
  id: number | null,
  entrada: DadosCatequese,
): Promise<ResultadoCatequese> {
  if ((await lerSessao()).estado !== "ok")
    return { ok: false, erros: { geral: MSG_SEM_PERMISSAO } };

  const e: DadosCatequese = {
    ...entrada,
    ordem: Number(entrada.ordem),
    titulo: String(entrada.titulo ?? "").trim(),
    slug: String(entrada.slug ?? "")
      .trim()
      .toLowerCase(),
    resumo: String(entrada.resumo ?? "").trim(),
    corpo_md: String(entrada.corpo_md ?? ""),
    referencias_cic: String(entrada.referencias_cic ?? "").trim(),
    fontes: String(entrada.fontes ?? "")
      .replace(/\r\n/g, "\n")
      .trim(),
  };
  const erros = validar(e);
  if (Object.keys(erros).length) return { ok: false, erros };

  const linha = {
    ordem: e.ordem,
    titulo: e.titulo,
    slug: e.slug,
    resumo: e.resumo || null,
    corpo_md: e.corpo_md,
    referencias_cic: e.referencias_cic || null,
    fontes: e.fontes || null,
    status: e.status,
    capa_id: e.capa_id,
  };

  const supabase = await createClient();
  const { data, error } = id
    ? await supabase
        .from("catequeses")
        .update(linha)
        .eq("id", id)
        .select("id")
        .single<{ id: number }>()
    : await supabase
        .from("catequeses")
        .insert(linha)
        .select("id")
        .single<{ id: number }>();

  if (error) {
    if (error.code === "23505") {
      return error.message.includes("ordem")
        ? { ok: false, erros: { ordem: "Já existe uma lição com esta ordem." } }
        : {
            ok: false,
            erros: { slug: "Já existe uma lição com este endereço." },
          };
    }
    if (error.code === "23503") {
      return {
        ok: false,
        erros: { capa_id: "A capa escolhida não existe mais." },
      };
    }
    console.error("salvarCatequese:", error.code, error.message);
    return {
      ok: false,
      erros: { geral: "Não foi possível salvar. Tente de novo." },
    };
  }

  invalidar();
  return {
    ok: true,
    id: data.id,
    slug: e.slug,
    status: e.status,
    salvoEm: new Date().toISOString(),
  };
}

/**
 * Troca a ordem da lição com a vizinha (acima ou abaixo). Como `ordem` é
 * única, a troca passa por um valor temporário negativo:
 * A → -A.id, B → ordem de A, A → ordem de B.
 */
export async function moverCatequese(
  id: number,
  direcao: "subir" | "descer",
): Promise<void> {
  if ((await lerSessao()).estado !== "ok") redirect("/login");
  const supabase = await createClient();

  const { data: atual } = await supabase
    .from("catequeses")
    .select("id, ordem")
    .eq("id", id)
    .maybeSingle<{ id: number; ordem: number }>();
  if (!atual) redirect("/admin/catequeses");

  const vizinhaQ = supabase.from("catequeses").select("id, ordem");
  const { data: vizinha } = await (
    direcao === "subir"
      ? vizinhaQ.lt("ordem", atual.ordem).order("ordem", { ascending: false })
      : vizinhaQ.gt("ordem", atual.ordem).order("ordem", { ascending: true })
  )
    .limit(1)
    .maybeSingle<{ id: number; ordem: number }>();
  if (!vizinha) redirect("/admin/catequeses"); // já está no topo/fim

  const temporario = -atual.id; // negativo: nunca colide com ordens reais
  const passos = [
    () =>
      supabase
        .from("catequeses")
        .update({ ordem: temporario })
        .eq("id", atual.id),
    () =>
      supabase
        .from("catequeses")
        .update({ ordem: atual.ordem })
        .eq("id", vizinha.id),
    () =>
      supabase
        .from("catequeses")
        .update({ ordem: vizinha.ordem })
        .eq("id", atual.id),
  ];
  for (const [i, passo] of passos.entries()) {
    const { error } = await passo();
    if (error) {
      console.error(`moverCatequese(passo ${i + 1}):`, error.message);
      // Desfaz o que der para desfazer e sai.
      if (i >= 1)
        await supabase
          .from("catequeses")
          .update({ ordem: vizinha.ordem })
          .eq("id", vizinha.id);
      await supabase
        .from("catequeses")
        .update({ ordem: atual.ordem })
        .eq("id", atual.id);
      redirect("/admin/catequeses?aviso=erro-ordem");
    }
  }

  invalidar();
  redirect("/admin/catequeses");
}

/** Exclui a lição e volta à lista. */
export async function excluirCatequese(
  id: number,
): Promise<{ ok: false; erro: string }> {
  if ((await lerSessao()).estado !== "ok")
    return { ok: false, erro: MSG_SEM_PERMISSAO };
  const supabase = await createClient();
  const { error } = await supabase.from("catequeses").delete().eq("id", id);
  if (error) {
    console.error("excluirCatequese:", error.message);
    return { ok: false, erro: "Não foi possível excluir a lição." };
  }
  invalidar();
  redirect("/admin/catequeses?aviso=excluida");
}
