"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { listarPerguntas } from "@/lib/admin/perguntas";
import { lerSessao } from "@/lib/auth/sessao";
import type { Status } from "@/lib/historias-regras";
import {
  ehCategoriaPergunta,
  type CategoriaPergunta,
} from "@/lib/perguntas-regras";
import { SLUG_RE } from "@/lib/slug";
import { createClient } from "@/lib/supabase/server";

export type DadosPergunta = {
  pergunta: string;
  slug: string;
  categoria: CategoriaPergunta;
  resposta_md: string;
  status: Status;
};
export type ErrosPergunta = Partial<
  Record<keyof DadosPergunta | "geral", string>
>;

const MSG_SEM_PERMISSAO =
  "Sua sessão expirou ou você não tem permissão. Entre de novo.";

function validar(e: DadosPergunta): ErrosPergunta {
  const erros: ErrosPergunta = {};
  if (!e.pergunta) erros.pergunta = "Informe a pergunta.";
  else if (e.pergunta.length > 200)
    erros.pergunta = "Máximo de 200 caracteres.";
  if (!e.slug) erros.slug = "Informe o endereço (slug).";
  else if (!SLUG_RE.test(e.slug) || e.slug.length > 100)
    erros.slug = "Use só letras minúsculas, números e hífen.";
  if (!ehCategoriaPergunta(e.categoria))
    erros.categoria = "Escolha uma categoria.";
  if (!e.resposta_md.trim()) erros.resposta_md = "Escreva a resposta.";
  else if (e.resposta_md.length > 20_000)
    erros.resposta_md = "Máximo de 20.000 caracteres.";
  if (e.status !== "rascunho" && e.status !== "publicado")
    erros.status = "Status inválido.";
  return erros;
}

/** Cria (id = null) ou atualiza; sucesso volta à lista com aviso. */
export async function salvarPergunta(
  id: number | null,
  entrada: DadosPergunta,
): Promise<{ ok: false; erros: ErrosPergunta }> {
  if ((await lerSessao()).estado !== "ok")
    return { ok: false, erros: { geral: MSG_SEM_PERMISSAO } };

  const e: DadosPergunta = {
    pergunta: String(entrada.pergunta ?? "").trim(),
    slug: String(entrada.slug ?? "")
      .trim()
      .toLowerCase(),
    categoria: entrada.categoria,
    resposta_md: String(entrada.resposta_md ?? "")
      .replace(/\r\n/g, "\n")
      .trim(),
    status: entrada.status,
  };
  const erros = validar(e);
  if (Object.keys(erros).length) return { ok: false, erros };

  const supabase = await createClient();
  const linha = {
    pergunta: e.pergunta,
    slug: e.slug,
    categoria: e.categoria,
    resposta_md: e.resposta_md,
    status: e.status,
  };

  let error;
  if (id) {
    ({ error } = await supabase.from("perguntas").update(linha).eq("id", id));
  } else {
    // Nova pergunta vai para o fim da sua categoria.
    const atuais = await listarPerguntas();
    const ultima = Math.max(0, ...atuais.map((p) => p.ordem));
    ({ error } = await supabase
      .from("perguntas")
      .insert({ ...linha, ordem: ultima + 1 }));
  }

  if (error) {
    if (error.code === "23505")
      return {
        ok: false,
        erros: { slug: "Já existe uma pergunta com este endereço." },
      };
    console.error("salvarPergunta:", error.code, error.message);
    return {
      ok: false,
      erros: { geral: "Não foi possível salvar. Tente de novo." },
    };
  }

  updateTag("perguntas");
  redirect("/admin/perguntas?aviso=salva");
}

/**
 * Sobe/desce uma pergunta dentro da sua categoria e renumera a lista
 * inteira (1, 2, 3…, na ordem das seções), já com a troca aplicada.
 */
export async function moverPergunta(
  id: number,
  direcao: "subir" | "descer",
): Promise<void> {
  if ((await lerSessao()).estado !== "ok") redirect("/login");

  const lista = await listarPerguntas();
  const i = lista.findIndex((p) => p.id === id);
  const j = direcao === "subir" ? i - 1 : i + 1;
  if (
    i < 0 ||
    j < 0 ||
    j >= lista.length ||
    lista[i].categoria !== lista[j].categoria
  )
    redirect("/admin/perguntas");
  [lista[i], lista[j]] = [lista[j], lista[i]];

  const supabase = await createClient();
  const mudancas = lista
    .map((p, k) => ({ id: p.id, ordem: k + 1, antes: p.ordem }))
    .filter((m) => m.ordem !== m.antes);
  for (const m of mudancas) {
    const { error } = await supabase
      .from("perguntas")
      .update({ ordem: m.ordem })
      .eq("id", m.id);
    if (error) {
      console.error("moverPergunta:", error.message);
      redirect("/admin/perguntas?aviso=erro-ordem");
    }
  }

  updateTag("perguntas");
  redirect("/admin/perguntas");
}

export async function excluirPergunta(
  id: number,
): Promise<{ ok: false; erro: string }> {
  if ((await lerSessao()).estado !== "ok")
    return { ok: false, erro: MSG_SEM_PERMISSAO };
  const supabase = await createClient();
  const { error } = await supabase.from("perguntas").delete().eq("id", id);
  if (error) {
    console.error("excluirPergunta:", error.message);
    return { ok: false, erro: "Não foi possível excluir a pergunta." };
  }
  updateTag("perguntas");
  redirect("/admin/perguntas?aviso=excluida");
}
