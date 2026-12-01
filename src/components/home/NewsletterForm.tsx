"use client";

import { atraso, REVELAR } from "@/lib/revelar";
import { useActionState } from "react";
import { inscrever, type EstadoInscricao } from "@/lib/acoes/newsletter";

const INICIAL: EstadoInscricao = { status: "ocioso", mensagem: "", email: "" };

export function NewsletterForm() {
  const [estado, acao, enviando] = useActionState(inscrever, INICIAL);
  const erro = estado.status === "erro";

  return (
    <form
      {...REVELAR}
      style={atraso(1)}
      action={acao}
      aria-labelledby="newsletter-titulo"
      className="relative flex flex-col gap-3.5 rounded-[14px] border border-borda bg-superficie p-6 md:flex-[1_1_420px] md:rounded-2xl md:p-11"
    >
      <h2
        id="newsletter-titulo"
        className="font-serif text-[26px] font-semibold leading-tight text-titulo md:text-[34px]"
      >
        Uma história por semana
      </h2>
      <p className="text-[15px] leading-[1.55] text-texto-suave">
        Receba no e-mail a nova história e a catequese da semana.
      </p>

      <label
        htmlFor="newsletter-email"
        className="text-[13px] font-semibold text-texto"
      >
        E-mail
      </label>
      <div className="flex flex-wrap gap-2.5">
        <input
          id="newsletter-email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          required
          placeholder="seu@email.com"
          defaultValue={estado.email}
          aria-invalid={erro || undefined}
          aria-describedby="newsletter-retorno"
          className="h-12 min-w-0 flex-[1_1_200px] rounded-full border border-texto-suave/70 bg-superficie px-5 text-texto placeholder:text-texto-suave focus:border-destaque focus:outline-2 focus:outline-offset-2 focus:outline-destaque aria-invalid:border-destaque"
        />
        <button
          type="submit"
          disabled={enviando}
          className="h-12 rounded-full bg-titulo px-6 font-semibold text-superficie transition duration-200 hover:bg-titulo/90 disabled:opacity-70 motion-safe:hover:-translate-y-0.5 motion-safe:active:translate-y-0"
        >
          {enviando ? "Enviando…" : "Inscrever"}
        </button>
      </div>

      {/* Honeypot anti-spam: fora da tela e fora da ordem de tabulação. */}
      <div
        aria-hidden="true"
        className="absolute -left-[9999px] h-px w-px overflow-hidden"
      >
        <label htmlFor="newsletter-site">Não preencha este campo</label>
        <input
          id="newsletter-site"
          name="site"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          defaultValue=""
        />
      </div>

      <p
        id="newsletter-retorno"
        aria-live="polite"
        className={`min-h-6 text-sm font-medium ${erro ? "text-destaque" : "text-texto"}`}
      >
        {estado.mensagem}
      </p>
    </form>
  );
}
