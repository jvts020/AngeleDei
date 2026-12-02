"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { listarOracoes } from "@/lib/admin/oracoes-festas";
import { lerSessao } from "@/lib/auth/sessao";
import type { Status } from "@/lib/historias-regras";
import { ehCategoriaOracao, type CategoriaOracao } from "@/lib/oracoes-regras";
import { SLUG_RE } from "@/lib/slug";
import { createClient } from "@/lib/supabase/server";

export type DadosOracao = {
  titulo: string;
  slug: string;
  texto: string;
  origem: string;
  categoria: CategoriaOracao | "";
  /** Slug da mesma oração em outra língua ("" = nenhuma). */
  par_slug: string;
  status: Status;
};
export type ErrosOracao = Partial<Record<keyof DadosOracao | "geral", string>>;

const MSG_SEM_PERMISSAO =
  "Sua sessão expirou ou você não tem permissão. Entre de novo.";

function validar(e: DadosOracao): ErrosOracao {
  const erros: ErrosOracao = {};
  if (!e.titulo) erros.titulo = "Informe o título.";
  else if (e.titulo.length > 200) erros.titulo = "Máximo de 200 caracteres.";
  if (!e.slug) erros.slug = "Informe o endereço (slug).";
  else if (!SLUG_RE.test(e.slug) || e.slug.length > 100)
    erros.slug = "Use só letras minúsculas, números e hífen.";
  if (!e.texto.trim()) erros.texto = "Informe o texto da oração.";
  else if (e.texto.length > 10_000)
    erros.texto = "Máximo de 10.000 caracteres.";
  if (e.origem.length > 200) erros.origem = "Máximo de 200 caracteres.";
  if (e.categoria !== "" && !ehCategoriaOracao(e.categoria))
    erros.categoria = "Categoria inválida.";
  if (e.status !== "rascunho" && e.status !== "publicado")
    erros.status = "Status inválido.";
  return erros;
}

/** Cria (id = null) ou atualiza; sucesso volta à lista com aviso. */
export async function salvarOracao(
  id: number | null,
  entrada: DadosOracao,
): Promise<{ ok: false; erros: ErrosOracao }> {
  if ((await lerSessao()).estado !== "ok")
    return { ok: false, erros: { geral: MSG_SEM_PERMISSAO } };

  const e: DadosOracao = {
    titulo: String(entrada.titulo ?? "").trim(),
    slug: String(entrada.slug ?? "")
      .trim()
      .toLowerCase(),
    // Quebras de linha são preservadas; só remove espaços nas pontas.
    texto: String(entrada.texto ?? "")
      .replace(/\r\n/g, "\n")
      .trim(),
    origem: String(entrada.origem ?? "").trim(),
    categoria: entrada.categoria ?? "",
    par_slug: String(entrada.par_slug ?? "").trim(),
    status: entrada.status,
  };
  const erros = validar(e);

  // Versão em outra língua: outra oração existente.
  const atuais = await listarOracoes();
  const anterior = id ? atuais.find((o) => o.id === id) : undefined;
  if (e.par_slug) {
    if (e.par_slug === e.slug)
      erros.par_slug = "Escolha outra oração, não a própria.";
    else if (!atuais.some((o) => o.slug === e.par_slug && o.id !== id))
      erros.par_slug = "Essa oração não existe mais. Escolha outra.";
  }
  if (Object.keys(erros).length) return { ok: false, erros };

  const supabase = await createClient();
  const linha = {
    titulo: e.titulo,
    slug: e.slug,
    texto: e.texto,
    origem: e.origem || null,
    categoria: e.categoria || null,
    par_slug: e.par_slug || null,
    status: e.status,
  };

  let error;
  if (id) {
    ({ error } = await supabase.from("oracoes").update(linha).eq("id", id));
  } else {
    // Nova oração vai para o fim da lista.
    const ultima = Math.max(0, ...atuais.map((o) => o.ordem ?? 0));
    ({ error } = await supabase
      .from("oracoes")
      .insert({ ...linha, ordem: ultima + 1 }));
  }

  if (error) {
    if (error.code === "23505")
      return {
        ok: false,
        erros: { slug: "Já existe uma oração com este endereço." },
      };
    console.error("salvarOracao:", error.code, error.message);
    return {
      ok: false,
      erros: { geral: "Não foi possível salvar. Tente de novo." },
    };
  }

  // Mantém os pares coerentes (falhas aqui não desfazem o salvamento).
  if (anterior && anterior.slug !== e.slug) {
    // Slug mudou: quem apontava para o antigo passa a apontar para o novo.
    await supabase
      .from("oracoes")
      .update({ par_slug: e.slug })
      .eq("par_slug", anterior.slug);
  }
  if (e.par_slug) {
    // A outra oração ganha o par de volta, se ainda não tiver um.
    await supabase
      .from("oracoes")
      .update({ par_slug: e.slug })
      .eq("slug", e.par_slug)
      .is("par_slug", null);
  }

  updateTag("oracoes");
  redirect("/admin/oracoes?aviso=salva");
}

/**
 * Sobe/desce uma oração. Como `ordem` não é única e pode ser nula,
 * renumera a lista inteira (1, 2, 3…) já com a troca aplicada.
 */
export async function moverOracao(
  id: number,
  direcao: "subir" | "descer",
): Promise<void> {
  if ((await lerSessao()).estado !== "ok") redirect("/login");

  const lista = await listarOracoes();
  const i = lista.findIndex((o) => o.id === id);
  const j = direcao === "subir" ? i - 1 : i + 1;
  if (i < 0 || j < 0 || j >= lista.length) redirect("/admin/oracoes");
  [lista[i], lista[j]] = [lista[j], lista[i]];

  const supabase = await createClient();
  const mudancas = lista
    .map((o, k) => ({ id: o.id, ordem: k + 1, antes: o.ordem }))
    .filter((m) => m.ordem !== m.antes);
  for (const m of mudancas) {
    const { error } = await supabase
      .from("oracoes")
      .update({ ordem: m.ordem })
      .eq("id", m.id);
    if (error) {
      console.error("moverOracao:", error.message);
      redirect("/admin/oracoes?aviso=erro-ordem");
    }
  }

  updateTag("oracoes");
  redirect("/admin/oracoes");
}

export async function excluirOracao(
  id: number,
): Promise<{ ok: false; erro: string }> {
  if ((await lerSessao()).estado !== "ok")
    return { ok: false, erro: MSG_SEM_PERMISSAO };
  const supabase = await createClient();
  const { error } = await supabase.from("oracoes").delete().eq("id", id);
  if (error) {
    console.error("excluirOracao:", error.message);
    return { ok: false, erro: "Não foi possível excluir a oração." };
  }
  updateTag("oracoes");
  redirect("/admin/oracoes?aviso=excluida");
}
