"use server";

import { createClient } from "@/lib/supabase/public";

export type EstadoInscricao = {
  status: "ocioso" | "ok" | "erro";
  mensagem: string;
  /** Devolvido para o campo não esvaziar quando há erro. */
  email: string;
};

// Mesma regra do check da tabela public.inscritos.
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const SUCESSO = "Inscrição recebida.";

export async function inscrever(
  _anterior: EstadoInscricao,
  form: FormData,
): Promise<EstadoInscricao> {
  // Honeypot: pessoas não veem o campo "site"; robôs costumam preenchê-lo.
  // Responde como sucesso para não dar pista ao robô.
  if (String(form.get("site") ?? "").trim() !== "") {
    return { status: "ok", mensagem: SUCESSO, email: "" };
  }

  const email = String(form.get("email") ?? "").trim();
  if (!email || email.length > 254 || !EMAIL_RE.test(email)) {
    return {
      status: "erro",
      mensagem:
        "Confira o e-mail: parece que falta algo, como o @ ou o domínio.",
      email,
    };
  }

  // Insert anônimo (RLS permite com confirmado = false). Sem .select():
  // anônimos não têm permissão de leitura em inscritos.
  const { error } = await createClient()
    .from("inscritos")
    .insert({ email, confirmado: false });

  // 23505 = e-mail já inscrito (índice único em lower(email)): sucesso silencioso.
  if (error && error.code !== "23505") {
    console.error("inscrever:", error.code, error.message);
    return {
      status: "erro",
      mensagem: "Não conseguimos registrar agora. Tente de novo em instantes.",
      email,
    };
  }

  return { status: "ok", mensagem: SUCESSO, email: "" };
}
