"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { lerSessao } from "@/lib/auth/sessao";
import {
  RESUMO_MAX,
  pendenciasParaPublicar,
  tempoDeLeitura,
  type Status,
} from "@/lib/historias-regras";
import { SLUG_RE, slugify } from "@/lib/slug";
import { createClient } from "@/lib/supabase/server";

export type DadosHistoria = {
  titulo: string;
  slug: string;
  resumo: string;
  corpo_md: string;
  fontes: string;
  status: Status;
  santo_id: number | null;
  capa_id: number | null;
  /** Tags existentes (id) e novas (só nome). */
  tags: { id?: number; nome: string }[];
};

export type ErrosHistoria = Partial<
  Record<keyof DadosHistoria | "geral" | "publicar", string>
>;

export type ResultadoHistoria =
  | {
      ok: true;
      id: number;
      slug: string;
      status: Status;
      publicado_em: string | null;
      salvoEm: string;
      tags: { id: number; nome: string }[];
    }
  | { ok: false; erros: ErrosHistoria };

const SEM_PERMISSAO: ResultadoHistoria = {
  ok: false,
  erros: {
    geral: "Sua sessão expirou ou você não tem permissão. Entre de novo.",
  },
};

// Histórias aparecem na home e nas páginas de santos.
function invalidar() {
  updateTag("historias");
  updateTag("santos");
}

const LIMITES = {
  titulo: 200,
  slug: 100,
  resumo: RESUMO_MAX,
  fontes: 4000,
  corpo_md: 200_000,
} as const;

function validar(e: DadosHistoria): ErrosHistoria {
  const erros: ErrosHistoria = {};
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
  for (const campo of ["santo_id", "capa_id"] as const) {
    const v = e[campo];
    if (v !== null && !(Number.isInteger(v) && v > 0))
      erros[campo] = "Valor inválido.";
  }
  if (e.tags.length > 20) erros.tags = "Use no máximo 20 tags.";
  if (e.tags.some((t) => !t.nome.trim() || t.nome.trim().length > 40)) {
    erros.tags = "Cada tag precisa ter entre 1 e 40 caracteres.";
  }
  if (e.status === "publicado") {
    const falta = pendenciasParaPublicar(e);
    if (falta.length)
      erros.publicar = `Para publicar, falta: ${falta.join(", ")}.`;
  }
  return erros;
}

/** Garante as tags (cria as novas) e devolve os ids. */
async function resolverTags(
  supabase: Awaited<ReturnType<typeof createClient>>,
  tags: DadosHistoria["tags"],
): Promise<{ id: number; nome: string }[]> {
  const existentes = tags
    .filter((t) => t.id)
    .map((t) => ({ id: t.id!, nome: t.nome.trim() }));
  const novas = tags
    .filter((t) => !t.id)
    .map((t) => ({ nome: t.nome.trim(), slug: slugify(t.nome, 40) }))
    .filter((t) => t.slug);
  if (novas.length === 0) return existentes;

  // Insere só as que não existem (pelo slug) sem renomear as existentes;
  // depois busca todas pelo slug para obter os ids.
  const { error } = await supabase
    .from("tags")
    .upsert(novas, { onConflict: "slug", ignoreDuplicates: true });
  if (error) throw new Error(`tags: ${error.message}`);
  const { data, error: eBusca } = await supabase
    .from("tags")
    .select("id, nome")
    .in(
      "slug",
      novas.map((t) => t.slug),
    );
  if (eBusca) throw new Error(`tags: ${eBusca.message}`);
  const porId = new Map([...existentes, ...(data ?? [])].map((t) => [t.id, t]));
  return [...porId.values()];
}

/** Cria (id = null) ou atualiza uma história, com suas tags. */
export async function salvarHistoria(
  id: number | null,
  entrada: DadosHistoria,
): Promise<ResultadoHistoria> {
  if ((await lerSessao()).estado !== "ok") return SEM_PERMISSAO;

  const e: DadosHistoria = {
    ...entrada,
    titulo: String(entrada.titulo ?? "").trim(),
    slug: String(entrada.slug ?? "")
      .trim()
      .toLowerCase(),
    resumo: String(entrada.resumo ?? "").trim(),
    corpo_md: String(entrada.corpo_md ?? ""),
    fontes: String(entrada.fontes ?? "").trim(),
    tags: Array.isArray(entrada.tags) ? entrada.tags : [],
  };
  const erros = validar(e);
  if (Object.keys(erros).length) return { ok: false, erros };

  const supabase = await createClient();

  // publicado_em: só na primeira vez que vira "publicado"; não muda depois.
  let publicadoEm: string | null = null;
  if (id) {
    const { data: atual } = await supabase
      .from("historias")
      .select("publicado_em")
      .eq("id", id)
      .maybeSingle<{ publicado_em: string | null }>();
    publicadoEm = atual?.publicado_em ?? null;
  }
  if (e.status === "publicado" && !publicadoEm)
    publicadoEm = new Date().toISOString();

  const linha = {
    titulo: e.titulo,
    slug: e.slug,
    resumo: e.resumo || null,
    corpo_md: e.corpo_md,
    fontes: e.fontes || null,
    status: e.status,
    santo_id: e.santo_id,
    capa_id: e.capa_id,
    tempo_leitura: tempoDeLeitura(e.corpo_md),
    publicado_em: publicadoEm,
  };

  const { data: salva, error } = id
    ? await supabase
        .from("historias")
        .update(linha)
        .eq("id", id)
        .select("id")
        .single<{ id: number }>()
    : await supabase
        .from("historias")
        .insert(linha)
        .select("id")
        .single<{ id: number }>();

  if (error) {
    if (error.code === "23505") {
      return {
        ok: false,
        erros: { slug: "Já existe uma história com este endereço." },
      };
    }
    if (error.code === "23503") {
      return {
        ok: false,
        erros: { geral: "O santo ou a capa escolhidos não existem mais." },
      };
    }
    console.error("salvarHistoria:", error.code, error.message);
    return {
      ok: false,
      erros: { geral: "Não foi possível salvar. Tente de novo." },
    };
  }

  // Tags: grava o conjunto atual em historia_tags.
  let tags: { id: number; nome: string }[] = [];
  try {
    tags = await resolverTags(supabase, e.tags);
    const ids = tags.map((t) => t.id);
    const apagar = supabase
      .from("historia_tags")
      .delete()
      .eq("historia_id", salva.id);
    const { error: eDel } = ids.length
      ? await apagar.not("tag_id", "in", `(${ids.join(",")})`)
      : await apagar;
    if (eDel) throw new Error(eDel.message);
    if (ids.length) {
      const { error: eIns } = await supabase.from("historia_tags").upsert(
        ids.map((tag_id) => ({ historia_id: salva.id, tag_id })),
        { onConflict: "historia_id,tag_id", ignoreDuplicates: true },
      );
      if (eIns) throw new Error(eIns.message);
    }
  } catch (falha) {
    console.error("salvarHistoria(tags):", falha);
    invalidar();
    return {
      ok: false,
      erros: {
        tags: "A história foi salva, mas as tags não. Tente salvar de novo.",
      },
    };
  }

  invalidar();
  return {
    ok: true,
    id: salva.id,
    slug: e.slug,
    status: e.status,
    publicado_em: publicadoEm,
    salvoEm: new Date().toISOString(),
    tags: tags.sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR")),
  };
}

/** Exclui a história (historia_tags sai em cascata) e volta à lista. */
export async function excluirHistoria(
  id: number,
): Promise<{ ok: false; erro: string }> {
  if ((await lerSessao()).estado !== "ok") {
    return {
      ok: false,
      erro: "Sua sessão expirou ou você não tem permissão. Entre de novo.",
    };
  }
  const supabase = await createClient();
  const { error } = await supabase.from("historias").delete().eq("id", id);
  if (error) {
    console.error("excluirHistoria:", error.message);
    return { ok: false, erro: "Não foi possível excluir a história." };
  }
  invalidar();
  redirect("/admin/historias?aviso=excluida");
}
