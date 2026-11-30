"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";

// Mensagens do Supabase Auth em português.
function mensagemDeErro(codigo: string | undefined): string {
  switch (codigo) {
    case "invalid_credentials":
      return "E-mail ou senha incorretos.";
    case "email_not_confirmed":
      return "Confirme seu e-mail antes de entrar.";
    case "over_request_rate_limit":
    case "over_email_send_rate_limit":
      return "Muitas tentativas. Aguarde um pouco e tente de novo.";
    case "user_banned":
      return "Este acesso está bloqueado. Fale com um administrador.";
    default:
      return "Não foi possível entrar agora. Tente de novo em instantes.";
  }
}

const CAMPO =
  "h-12 w-full rounded-lg border border-texto-suave/70 bg-superficie px-4 text-texto focus:border-destaque focus:outline-2 focus:outline-offset-2 focus:outline-destaque";

export function LoginForm() {
  const router = useRouter();
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function entrar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    const senha = String(form.get("senha") ?? "");
    if (!email || !senha) {
      setErro("Preencha e-mail e senha.");
      return;
    }

    setEnviando(true);
    setErro("");
    const { error } = await createClient().auth.signInWithPassword({
      email,
      password: senha,
    });

    if (error) {
      setErro(mensagemDeErro(error.code));
      setEnviando(false);
      return;
    }
    // Sessão gravada em cookies pelo @supabase/ssr; o layout do admin a lê.
    router.replace("/admin");
    router.refresh();
  }

  return (
    <form onSubmit={entrar} noValidate className="mt-6 flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="login-email"
          className="text-sm font-semibold text-texto"
        >
          E-mail
        </label>
        <input
          id="login-email"
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          required
          aria-invalid={erro ? true : undefined}
          aria-describedby="login-erro"
          className={CAMPO}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="login-senha"
          className="text-sm font-semibold text-texto"
        >
          Senha
        </label>
        <input
          id="login-senha"
          name="senha"
          type="password"
          autoComplete="current-password"
          required
          aria-invalid={erro ? true : undefined}
          aria-describedby="login-erro"
          className={CAMPO}
        />
      </div>

      <p
        id="login-erro"
        role="alert"
        className="min-h-5 text-sm font-medium text-destaque"
      >
        {erro}
      </p>

      <button
        type="submit"
        disabled={enviando}
        aria-busy={enviando}
        className="h-12 rounded-full bg-titulo px-6 font-semibold text-superficie transition duration-200 hover:bg-titulo/90 disabled:opacity-70"
      >
        {enviando ? "Entrando…" : "Entrar"}
      </button>
    </form>
  );
}
