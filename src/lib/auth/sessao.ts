import "server-only";
import { connection } from "next/server";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

export type Papel = "admin" | "editor";

export type Sessao =
  | { estado: "anonimo" }
  | { estado: "sem-papel"; email: string | null }
  | {
      estado: "ok";
      userId: string;
      email: string | null;
      nome: string;
      papel: Papel;
    };

/**
 * Lê o usuário (getUser valida o token no Supabase Auth) e o papel em
 * public.perfis. Lê cookies: chamar só dentro de <Suspense>, nunca em
 * "use cache". Retorna um objeto estreito, sem tokens. Memoizada por
 * requisição (React cache): layout e página compartilham a mesma leitura.
 */
export const lerSessao = cache(async (): Promise<Sessao> => {
  // A pré-renderização para aqui: o Supabase usa Date.now() ao validar o
  // token, e o Next não aceita valores instáveis durante o prerender.
  await connection();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { estado: "anonimo" };

  // RLS: cada usuário só lê o próprio perfil.
  const { data: perfil } = await supabase
    .from("perfis")
    .select("nome, papel")
    .eq("user_id", user.id)
    .maybeSingle<{ nome: string | null; papel: string }>();

  if (!perfil || (perfil.papel !== "admin" && perfil.papel !== "editor")) {
    return { estado: "sem-papel", email: user.email ?? null };
  }

  return {
    estado: "ok",
    userId: user.id,
    email: user.email ?? null,
    nome: perfil.nome?.trim() || user.email || "Equipe",
    papel: perfil.papel,
  };
});
