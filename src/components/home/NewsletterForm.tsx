"use client";

import Link from "@/components/ui/Link";
import {
  useEffect,
  useId,
  useRef,
  useState,
  useTransition,
  type FormEvent,
} from "react";
import { salvarInscricao } from "@/lib/acoes/newsletter";
import {
  emailValido,
  MSG_EMAIL_INVALIDO,
  type Origem,
} from "@/lib/newsletter-regras";
import { atraso, REVELAR } from "@/lib/revelar";

const BOTAO_PRIMARIO =
  "inline-flex min-h-11 items-center justify-center rounded-full bg-dourado px-6 text-[15px] font-semibold text-sobre-dourado transition duration-200 hover:brightness-105 disabled:opacity-70 active:scale-[0.98]";
const BOTAO_SECUNDARIO =
  "inline-flex min-h-11 items-center justify-center rounded-full border border-borda px-5 text-[15px] font-semibold text-titulo transition-colors hover:border-destaque hover:text-destaque disabled:opacity-70";

/**
 * Newsletter em modo "em breve": o envio ainda não começou. Ao enviar um
 * e-mail válido, abre um diálogo explicando isso e pedindo consentimento;
 * só no "Sim" o e-mail é salvo (confirmado = false). <dialog> nativo com
 * showModal: foco preso, Esc fecha, foco volta ao botão ao fechar.
 */
export function NewsletterForm({ origem = "home" }: { origem?: Origem }) {
  const ids = useId();
  const dialogo = useRef<HTMLDialogElement>(null);
  const [erro, setErro] = useState("");
  const [email, setEmail] = useState("");
  const [site, setSite] = useState("");
  const [fase, setFase] = useState<"pergunta" | "salvo">("pergunta");
  const [erroDialogo, setErroDialogo] = useState("");
  const [pendente, iniciar] = useTransition();
  const formulario = useRef<HTMLFormElement>(null);
  const botaoFechar = useRef<HTMLButtonElement>(null);

  // Ao sair da página, fecha o diálogo. O Next guarda a página anterior
  // escondida (sem desmontar): um <dialog> modal aberto ali deixaria a
  // página nova inteira inerte, sem aceitar cliques. O React roda este
  // cleanup quando a página é escondida ou desmontada.
  useEffect(() => {
    const d = dialogo.current;
    return () => d?.close();
  }, []);

  // Ao salvar, o conteúdo do diálogo muda: o foco vai para "Fechar".
  useEffect(() => {
    if (fase === "salvo") botaoFechar.current?.focus();
  }, [fase]);

  function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const dados = new FormData(e.currentTarget);
    const digitado = String(dados.get("email") ?? "").trim();
    if (!emailValido(digitado)) {
      setErro(MSG_EMAIL_INVALIDO);
      return;
    }
    setErro("");
    setEmail(digitado);
    setSite(String(dados.get("site") ?? ""));
    setFase("pergunta");
    setErroDialogo("");
    dialogo.current?.showModal();
  }

  function salvar() {
    setErroDialogo("");
    iniciar(async () => {
      const r = await salvarInscricao({ email, origem, site });
      if (r.ok) {
        setFase("salvo");
        formulario.current?.reset();
      } else setErroDialogo(r.mensagem);
    });
  }

  function fechar() {
    dialogo.current?.close();
  }

  return (
    <>
      <form
        {...REVELAR}
        style={atraso(1)}
        ref={formulario}
        onSubmit={enviar}
        noValidate
        aria-labelledby="newsletter-titulo"
        className="relative flex flex-col gap-3.5 rounded-[14px] border border-borda bg-superficie p-6 md:flex-[1_1_420px] md:rounded-2xl md:p-11"
      >
        <h2
          id="newsletter-titulo"
          className="font-serif text-[26px] font-semibold leading-tight text-titulo md:text-[34px]"
        >
          Três vezes por mês, no seu{" "}
          <span className="whitespace-nowrap">e-mail</span>
        </h2>
        <p className="text-[15px] leading-[1.55] text-texto-suave">
          Receba histórias de santos, catequeses e orações sobre os Santos
          Anjos.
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
            onChange={() => erro && setErro("")}
            aria-invalid={erro ? true : undefined}
            aria-describedby="newsletter-retorno"
            className="h-12 min-w-0 flex-[1_1_200px] rounded-full border border-texto-suave/70 bg-superficie px-5 text-texto placeholder:text-texto-suave focus:border-destaque focus:outline-2 focus:outline-offset-2 focus:outline-destaque aria-invalid:border-destaque"
          />
          <button
            type="submit"
            aria-haspopup="dialog"
            className="h-12 rounded-full bg-titulo px-6 font-semibold text-superficie transition duration-200 hover:bg-titulo/90 motion-safe:hover:-translate-y-0.5 motion-safe:active:translate-y-0"
          >
            Inscrever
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
          className="min-h-6 text-sm font-medium text-destaque"
        >
          {erro}
        </p>
      </form>

      <dialog
        ref={dialogo}
        aria-labelledby={`${ids}-titulo`}
        aria-describedby={`${ids}-texto`}
        // Fecha também clicando fora do cartão (no fundo escurecido).
        onClick={(e) => e.target === dialogo.current && !pendente && fechar()}
        className="m-auto w-[min(92vw,480px)] rounded-2xl border border-borda bg-superficie p-6 text-texto backdrop:bg-noite-escuro/70 md:p-8"
      >
        {fase === "pergunta" ? (
          <>
            <h2
              id={`${ids}-titulo`}
              className="font-serif text-[26px] font-semibold leading-tight text-titulo"
            >
              Em breve no seu e-mail
            </h2>
            <p
              id={`${ids}-texto`}
              className="mt-3 text-[15px] leading-relaxed text-texto"
            >
              O envio de histórias e catequeses por{" "}
              <span className="whitespace-nowrap">e-mail</span> ainda está sendo
              preparado. Quer deixar seu e-mail salvo? Quando começarmos, você
              receberá uma mensagem para confirmar a inscrição — e poderá
              cancelar quando quiser.
            </p>
            <p className="mt-4 break-all rounded-lg border border-borda bg-superficie-alt px-4 py-3 text-center text-[16px] font-semibold text-titulo">
              {email}
            </p>
            <p className="mt-3 text-sm">
              <Link
                href="/privacidade"
                onClick={fechar}
                className="text-destaque underline decoration-destaque/40 underline-offset-4 hover:decoration-destaque"
              >
                Como usamos seu e-mail
              </Link>
            </p>
            {erroDialogo && (
              <p
                role="alert"
                className="mt-3 text-sm font-medium text-destaque"
              >
                {erroDialogo}
              </p>
            )}
            <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={fechar}
                disabled={pendente}
                className={BOTAO_SECUNDARIO}
              >
                Agora não
              </button>
              <button
                type="button"
                autoFocus
                onClick={salvar}
                disabled={pendente}
                aria-busy={pendente}
                className={BOTAO_PRIMARIO}
              >
                {pendente ? "Salvando…" : "Sim, salvar meu e-mail"}
              </button>
            </div>
          </>
        ) : (
          <>
            <h2
              id={`${ids}-titulo`}
              className="font-serif text-[26px] font-semibold leading-tight text-titulo"
            >
              Em breve no seu e-mail
            </h2>
            <p
              id={`${ids}-texto`}
              role="status"
              className="mt-3 text-[15px] leading-relaxed text-texto"
            >
              Pronto! Seu e-mail está guardado. Avisaremos quando começar.
            </p>
            <div className="mt-6 flex justify-end">
              <button
                ref={botaoFechar}
                type="button"
                onClick={fechar}
                className={BOTAO_PRIMARIO}
              >
                Fechar
              </button>
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
