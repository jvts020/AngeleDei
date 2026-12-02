// Regras da newsletter compartilhadas entre formulário (cliente) e ação.

// Mesma regra do check da tabela public.inscritos.
export const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export function emailValido(email: string): boolean {
  return email.length > 0 && email.length <= 254 && EMAIL_RE.test(email);
}

/** Onde a pessoa se inscreveu (coluna inscritos.origem). */
export const ORIGENS = { home: "Página inicial" } as const;
export type Origem = keyof typeof ORIGENS;

export function ehOrigem(v: unknown): v is Origem {
  return typeof v === "string" && v in ORIGENS;
}

export const MSG_EMAIL_INVALIDO =
  "Confira o e-mail: parece que falta algo, como o @ ou o domínio.";
