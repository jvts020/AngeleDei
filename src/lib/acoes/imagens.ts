"use server";

import { updateTag } from "next/cache";
import {
  contarUsos,
  imagemPorId,
  listarImagens,
  type ImagemAdmin,
  type UsosImagem,
} from "@/lib/admin/imagens";
import { lerSessao } from "@/lib/auth/sessao";
import {
  BUCKET_IMAGENS,
  CAMINHO_RE,
  CHAVE_MAX,
  CHAVE_RE,
  PASTAS,
  pastaDoCaminho,
} from "@/lib/imagens-config";
import { createClient } from "@/lib/supabase/server";

type Erro = { ok: false; erro: string };

const SEM_PERMISSAO: Erro = {
  ok: false,
  erro: "Sua sessão expirou ou você não tem permissão. Entre de novo.",
};

// A imagem aparece embutida em santos, histórias, catequeses e coros.
function invalidarImagens() {
  for (const tag of ["imagens", "santos", "historias", "catequeses", "coros"]) {
    updateTag(tag);
  }
}

async function ehEditor() {
  return (await lerSessao()).estado === "ok";
}

type Campos = { alt: string; titulo: string | null; chave: string | null };

function validarCampos(entrada: {
  alt?: unknown;
  titulo?: unknown;
  chave?: unknown;
}): Campos | Erro {
  const alt = String(entrada.alt ?? "").trim();
  const titulo = String(entrada.titulo ?? "").trim() || null;
  const chave =
    String(entrada.chave ?? "")
      .trim()
      .toLowerCase() || null;

  if (!alt)
    return { ok: false, erro: "Descreva a imagem no texto alternativo." };
  if (alt.length > 500)
    return { ok: false, erro: "O texto alternativo passou de 500 caracteres." };
  if (titulo && titulo.length > 200)
    return { ok: false, erro: "O título passou de 200 caracteres." };
  if (chave && (chave.length > CHAVE_MAX || !CHAVE_RE.test(chave))) {
    return {
      ok: false,
      erro: "A chave só pode ter letras minúsculas, números e hífen (ex.: hero-home).",
    };
  }
  return { alt, titulo, chave };
}

function chaveEmUso(chave: string): Erro {
  return {
    ok: false,
    erro: `A chave "${chave}" já está em uso por outra imagem.`,
  };
}

// ---------------------------------------------------------------------------

export type ResultadoCriar = { ok: true; id: number } | Erro;

/** Registra em public.imagens um arquivo já enviado ao Storage pelo navegador. */
export async function criarImagem(entrada: {
  storage_path: string;
  alt: string;
  titulo?: string;
  chave?: string;
  largura: number;
  altura: number;
}): Promise<ResultadoCriar> {
  if (!(await ehEditor())) return SEM_PERMISSAO;

  const campos = validarCampos(entrada);
  if ("ok" in campos) return campos;

  const caminho = String(entrada.storage_path ?? "");
  const pasta = pastaDoCaminho(caminho);
  if (
    !CAMINHO_RE.test(caminho) ||
    !(PASTAS as readonly string[]).includes(pasta)
  ) {
    return { ok: false, erro: "Caminho de arquivo inválido." };
  }
  const largura = Math.round(Number(entrada.largura));
  const altura = Math.round(Number(entrada.altura));
  if (!(largura > 0 && altura > 0 && largura <= 10000 && altura <= 10000)) {
    return { ok: false, erro: "Dimensões da imagem inválidas." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("imagens")
    .insert({ storage_path: caminho, ...campos, largura, altura })
    .select("id")
    .single<{ id: number }>();

  if (error) {
    if (
      error.code === "23505" &&
      campos.chave &&
      error.message.includes("chave")
    ) {
      return chaveEmUso(campos.chave);
    }
    console.error("criarImagem:", error.code, error.message);
    return { ok: false, erro: "Não foi possível salvar os dados da imagem." };
  }

  invalidarImagens();
  return { ok: true, id: data.id };
}

// ---------------------------------------------------------------------------

export type ResultadoAtualizar =
  | { ok: true }
  | Erro
  | {
      ok: false;
      conflito: { chave: string; outraId: number; outraNome: string };
    };

/** Altera alt, título e chave. Se a chave estiver em outra imagem, devolve o conflito. */
export async function atualizarImagem(
  id: number,
  entrada: { alt: string; titulo: string; chave: string },
): Promise<ResultadoAtualizar> {
  if (!(await ehEditor())) return SEM_PERMISSAO;
  const campos = validarCampos(entrada);
  if ("ok" in campos) return campos;

  const supabase = await createClient();

  if (campos.chave) {
    const { data: outra } = await supabase
      .from("imagens")
      .select("id, titulo, storage_path")
      .eq("chave", campos.chave)
      .neq("id", id)
      .maybeSingle<{
        id: number;
        titulo: string | null;
        storage_path: string;
      }>();
    if (outra) {
      return {
        ok: false,
        conflito: {
          chave: campos.chave,
          outraId: outra.id,
          outraNome: outra.titulo || outra.storage_path,
        },
      };
    }
  }

  const { error } = await supabase.from("imagens").update(campos).eq("id", id);
  if (error) {
    if (error.code === "23505" && campos.chave) return chaveEmUso(campos.chave);
    console.error("atualizarImagem:", error.code, error.message);
    return { ok: false, erro: "Não foi possível salvar as alterações." };
  }

  invalidarImagens();
  return { ok: true };
}

/**
 * Salva alt/título e move a chave para esta imagem. A troca da chave é
 * atômica (função public.mover_chave_imagem, uma transação no Postgres).
 */
export async function moverChave(
  id: number,
  entrada: { alt: string; titulo: string; chave: string },
): Promise<{ ok: true } | Erro> {
  if (!(await ehEditor())) return SEM_PERMISSAO;
  const campos = validarCampos(entrada);
  if ("ok" in campos) return campos;
  if (!campos.chave) return { ok: false, erro: "Informe a chave." };

  const supabase = await createClient();
  const { error: e1 } = await supabase
    .from("imagens")
    .update({ alt: campos.alt, titulo: campos.titulo })
    .eq("id", id);
  if (e1) {
    console.error("moverChave(update):", e1.message);
    return { ok: false, erro: "Não foi possível salvar as alterações." };
  }

  const { error } = await supabase.rpc("mover_chave_imagem", {
    p_imagem_id: id,
    p_chave: campos.chave,
  });
  if (error) {
    console.error("moverChave(rpc):", error.code, error.message);
    const faltaMigration = error.code === "PGRST202" || error.code === "42883";
    return {
      ok: false,
      erro: faltaMigration
        ? "Falta rodar a migration 20261130190000_imagens_mover_chave.sql no Supabase."
        : "Não foi possível mover a chave.",
    };
  }

  invalidarImagens();
  return { ok: true };
}

// ---------------------------------------------------------------------------

/** Exclui a linha (os vínculos viram null via FK) e o arquivo no Storage. */
export async function excluirImagem(id: number): Promise<{ ok: true } | Erro> {
  if (!(await ehEditor())) return SEM_PERMISSAO;

  const imagem = await imagemPorId(id);
  if (!imagem) return { ok: false, erro: "Imagem não encontrada." };

  const supabase = await createClient();
  const { error } = await supabase.from("imagens").delete().eq("id", id);
  if (error) {
    console.error("excluirImagem:", error.message);
    return { ok: false, erro: "Não foi possível excluir a imagem." };
  }

  const { error: eArquivo } = await supabase.storage
    .from(BUCKET_IMAGENS)
    .remove([imagem.storage_path]);
  if (eArquivo) {
    // A linha já saiu; o arquivo órfão não aparece no site.
    console.error("excluirImagem(storage):", eArquivo.message);
  }

  invalidarImagens();
  return { ok: true };
}

/** Usos atuais (para confirmar a exclusão com dados frescos). */
export async function usosDaImagem(id: number): Promise<UsosImagem | null> {
  if (!(await ehEditor())) return null;
  return contarUsos(id);
}

// ---------------------------------------------------------------------------

export type ImagemSeletor = Pick<
  ImagemAdmin,
  "id" | "url" | "alt" | "titulo" | "pasta" | "chave"
>;

/** Busca para o SeletorImagem (modal). */
export async function buscarImagens(filtro: {
  q?: string;
  pasta?: string;
}): Promise<ImagemSeletor[]> {
  if (!(await ehEditor())) return [];
  const pasta = (PASTAS as readonly string[]).includes(filtro.pasta ?? "")
    ? filtro.pasta
    : "";
  const lista = await listarImagens({ q: filtro.q ?? "", pasta, limite: 60 });
  return lista.map(({ id, url, alt, titulo, pasta, chave }) => ({
    id,
    url,
    alt,
    titulo,
    pasta,
    chave,
  }));
}
