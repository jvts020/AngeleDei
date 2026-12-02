"use server";

import {
  ehOrigem,
  emailValido,
  MSG_EMAIL_INVALIDO,
} from "@/lib/newsletter-regras";
import { createClient } from "@/lib/supabase/public";

export type ResultadoInscricao = { ok: true } | { ok: false; mensagem: string };

/**
 * Salva o e-mail depois do "Sim, salvar meu e-mail" do diálogo. Fica com
 * confirmado = false: a confirmação (double opt-in) será pedida quando o
 * envio começar. consentimento_em registra o momento do "Sim".
 */
export async function salvarInscricao(entrada: {
  email: string;
  origem: string;
  /** Honeypot: pessoas não veem o campo; robôs costumam preenchê-lo. */
  site: string;
}): Promise<ResultadoInscricao> {
  // Robô: responde como sucesso, para não dar pista, e não grava nada.
  if (String(entrada.site ?? "").trim() !== "") return { ok: true };

  const email = String(entrada.email ?? "").trim();
  if (!emailValido(email)) return { ok: false, mensagem: MSG_EMAIL_INVALIDO };
  const origem = ehOrigem(entrada.origem) ? entrada.origem : null;

  // Insert anônimo (RLS permite com confirmado = false). Sem .select():
  // anônimos não têm permissão de leitura em inscritos.
  const { error } = await createClient().from("inscritos").insert({
    email,
    confirmado: false,
    consentimento_em: new Date().toISOString(),
    origem,
  });

  // 53400 = limite de inscrições por janela (trigger inscritos_limitar).
  if (error?.code === "53400") {
    return {
      ok: false,
      mensagem:
        "Recebemos muitas inscrições agora. Tente de novo em alguns minutos.",
    };
  }
  // 23505 = e-mail já inscrito (índice único em lower(email)): sucesso silencioso.
  if (error && error.code !== "23505") {
    console.error("salvarInscricao:", error.code, error.message);
    return {
      ok: false,
      mensagem: "Não conseguimos salvar agora. Tente de novo em instantes.",
    };
  }
  return { ok: true };
}
