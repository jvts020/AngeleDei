import { sair } from "@/lib/acoes/auth";

// Form com Server Action: funciona mesmo antes do JS carregar.
export function BotaoSair({ className = "" }: { className?: string }) {
  return (
    <form action={sair}>
      <button
        type="submit"
        className={`inline-flex min-h-11 items-center rounded-full border border-borda px-4 text-sm font-medium text-titulo transition-colors hover:border-destaque hover:text-destaque ${className}`}
      >
        Sair
      </button>
    </form>
  );
}
