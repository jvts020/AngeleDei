"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { atualizarImagem, moverChave } from "@/lib/acoes/imagens";
import { CHAVE_MAX } from "@/lib/imagens-config";
import { BOTAO_PRIMARIO, BOTAO_SECUNDARIO, CAMPO } from "../estilos";

type Valores = { alt: string; titulo: string; chave: string };
type Conflito = { chave: string; outraId: number; outraNome: string };

export function EditarImagemForm({
  id,
  inicial,
}: {
  id: number;
  inicial: Valores;
}) {
  const router = useRouter();
  const [valores, setValores] = useState<Valores>(inicial);
  const [conflito, setConflito] = useState<Conflito | null>(null);
  const [mensagem, setMensagem] = useState("");
  const [erro, setErro] = useState("");
  const [pendente, iniciar] = useTransition();

  const alterar =
    (campo: keyof Valores) => (e: { target: { value: string } }) => {
      setValores((v) => ({ ...v, [campo]: e.target.value }));
      setMensagem("");
      if (campo === "chave") setConflito(null);
    };

  function salvar(e: FormEvent) {
    e.preventDefault();
    setErro("");
    setMensagem("");
    setConflito(null);
    iniciar(async () => {
      const r = await atualizarImagem(id, valores);
      if (r.ok) {
        setMensagem("Alterações salvas.");
        router.refresh();
      } else if ("conflito" in r) {
        setConflito(r.conflito);
      } else {
        setErro(r.erro);
      }
    });
  }

  function mover() {
    setErro("");
    iniciar(async () => {
      const r = await moverChave(id, valores);
      if (r.ok) {
        setConflito(null);
        setMensagem(
          `Chave “${valores.chave.trim().toLowerCase()}” movida para esta imagem.`,
        );
        router.refresh();
      } else {
        setErro(r.erro);
      }
    });
  }

  return (
    <form onSubmit={salvar} noValidate className="flex flex-col gap-5">
      <h2 className="font-serif text-xl font-semibold text-titulo">Dados</h2>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="ed-alt" className="text-sm font-semibold text-texto">
          Texto alternativo{" "}
          <span className="font-normal text-texto-suave">(obrigatório)</span>
        </label>
        <textarea
          id="ed-alt"
          rows={3}
          required
          maxLength={500}
          value={valores.alt}
          onChange={alterar("alt")}
          aria-describedby="ed-alt-dica"
          className={`${CAMPO} py-2`}
        />
        <p id="ed-alt-dica" className="text-xs text-texto-suave">
          Descreva a imagem para quem não pode vê-la.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="ed-titulo"
            className="text-sm font-semibold text-texto"
          >
            Título{" "}
            <span className="font-normal text-texto-suave">(opcional)</span>
          </label>
          <input
            id="ed-titulo"
            maxLength={200}
            value={valores.titulo}
            onChange={alterar("titulo")}
            className={`${CAMPO} h-11`}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="ed-chave"
            className="text-sm font-semibold text-texto"
          >
            Chave{" "}
            <span className="font-normal text-texto-suave">(opcional)</span>
          </label>
          <input
            id="ed-chave"
            maxLength={CHAVE_MAX}
            value={valores.chave}
            onChange={alterar("chave")}
            aria-describedby="ed-chave-dica"
            className={`${CAMPO} h-11`}
          />
          <p id="ed-chave-dica" className="text-xs text-texto-suave">
            Posição fixa no site, ex.: hero-home. Deixe vazio para nenhuma.
          </p>
        </div>
      </div>

      {conflito && (
        <div
          role="alert"
          className="rounded-xl border border-destaque bg-superficie p-4 text-sm"
        >
          <p className="text-texto">
            A chave <strong>“{conflito.chave}”</strong> está na imagem{" "}
            <Link
              href={`/admin/imagens/${conflito.outraId}`}
              className="font-semibold text-destaque underline underline-offset-2"
            >
              {conflito.outraNome}
            </Link>
            .
          </p>
          <button
            type="button"
            onClick={mover}
            disabled={pendente}
            className={`${BOTAO_SECUNDARIO} mt-3`}
          >
            Mover chave para esta imagem
          </button>
        </div>
      )}

      <p
        role="status"
        aria-live="polite"
        className="min-h-5 text-sm font-medium text-texto"
      >
        {pendente ? "Salvando…" : mensagem}
      </p>
      {erro && (
        <p role="alert" className="-mt-3 text-sm font-medium text-destaque">
          {erro}
        </p>
      )}

      <div>
        <button type="submit" disabled={pendente} className={BOTAO_PRIMARIO}>
          Salvar alterações
        </button>
      </div>
    </form>
  );
}
