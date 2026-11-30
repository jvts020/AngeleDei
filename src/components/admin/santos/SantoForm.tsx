"use client";

import Link from "next/link";
import { useState, useTransition, type FormEvent } from "react";
import {
  salvarSanto,
  type DadosSanto,
  type ErrosSanto,
} from "@/lib/acoes/santos";
import { slugify } from "@/lib/slug";
import { BOTAO_PRIMARIO, BOTAO_SECUNDARIO, CAMPO } from "../estilos";
import { SeletorImagem, type ImagemEscolhida } from "../imagens/SeletorImagem";

type Inicial = Omit<DadosSanto, "retrato_id"> & {
  retrato: ImagemEscolhida | null;
};

const VAZIO: Inicial = {
  nome: "",
  slug: "",
  resumo: "",
  nascimento: "",
  morte: "",
  canonizacao: "",
  festa: "",
  retrato: null,
};

const CAMPOS_TEXTO: {
  campo: keyof Omit<DadosSanto, "retrato_id" | "nome" | "slug" | "resumo">;
  rotulo: string;
  dica?: string;
}[] = [
  { campo: "festa", rotulo: "Festa", dica: "Ex.: 23 de setembro" },
  {
    campo: "nascimento",
    rotulo: "Nascimento",
    dica: "Texto livre; datas antigas podem ser aproximadas",
  },
  { campo: "morte", rotulo: "Morte" },
  {
    campo: "canonizacao",
    rotulo: "Canonização",
    dica: "Ex.: 16 de junho de 2002, por João Paulo II",
  },
];

/** Formulário de santo: novo (id = null) e edição usam o mesmo componente. */
export function SantoForm({
  id = null,
  inicial = VAZIO,
}: {
  id?: number | null;
  inicial?: Inicial;
}) {
  const [valores, setValores] = useState(inicial);
  const [retrato, setRetrato] = useState<ImagemEscolhida | null>(
    inicial.retrato,
  );
  // Em santo novo o slug acompanha o nome até ser editado à mão.
  const [slugManual, setSlugManual] = useState(id !== null);
  const [erros, setErros] = useState<ErrosSanto>({});
  const [pendente, iniciar] = useTransition();

  function alterar(campo: keyof Inicial, valor: string) {
    setValores((v) => {
      const novo = { ...v, [campo]: valor };
      if (campo === "nome" && !slugManual) novo.slug = slugify(valor);
      return novo;
    });
    setErros((e) => ({ ...e, [campo]: undefined, geral: undefined }));
  }

  function enviar(e: FormEvent) {
    e.preventDefault();
    setErros({});
    iniciar(async () => {
      // Em caso de sucesso a ação redireciona para a lista.
      const r = await salvarSanto(id, {
        ...valores,
        retrato_id: retrato?.id ?? null,
      });
      setErros(r.erros);
      const primeiro = Object.keys(r.erros).find((k) => k !== "geral");
      if (primeiro) document.getElementById(`santo-${primeiro}`)?.focus();
    });
  }

  const erroDe = (campo: keyof ErrosSanto) =>
    erros[campo] ? (
      <p
        id={`santo-${campo}-erro`}
        className="text-sm font-medium text-destaque"
      >
        {erros[campo]}
      </p>
    ) : null;

  const descrito = (campo: keyof ErrosSanto, dica?: boolean) =>
    [
      erros[campo] ? `santo-${campo}-erro` : "",
      dica ? `santo-${campo}-dica` : "",
    ]
      .filter(Boolean)
      .join(" ") || undefined;

  return (
    <form onSubmit={enviar} noValidate className="flex flex-col gap-5">
      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="santo-nome"
          className="text-sm font-semibold text-texto"
        >
          Nome <span aria-hidden="true">*</span>
        </label>
        <input
          id="santo-nome"
          required
          maxLength={120}
          value={valores.nome}
          onChange={(e) => alterar("nome", e.target.value)}
          aria-invalid={erros.nome ? true : undefined}
          aria-describedby={descrito("nome")}
          className={`${CAMPO} h-11`}
        />
        {erroDe("nome")}
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="santo-slug"
          className="text-sm font-semibold text-texto"
        >
          Endereço (slug) <span aria-hidden="true">*</span>
        </label>
        <input
          id="santo-slug"
          required
          maxLength={80}
          value={valores.slug}
          onChange={(e) => {
            setSlugManual(true);
            alterar("slug", e.target.value);
          }}
          aria-invalid={erros.slug ? true : undefined}
          aria-describedby={descrito("slug", true)}
          className={`${CAMPO} h-11 font-mono text-sm`}
        />
        <p id="santo-slug-dica" className="text-xs text-texto-suave">
          Gerado a partir do nome; minúsculas, números e hífen. Pode editar.
        </p>
        {erroDe("slug")}
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="santo-resumo"
          className="text-sm font-semibold text-texto"
        >
          Resumo
        </label>
        <textarea
          id="santo-resumo"
          rows={4}
          maxLength={2000}
          value={valores.resumo}
          onChange={(e) => alterar("resumo", e.target.value)}
          aria-invalid={erros.resumo ? true : undefined}
          aria-describedby={descrito("resumo")}
          className={`${CAMPO} py-2`}
        />
        {erroDe("resumo")}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        {CAMPOS_TEXTO.map(({ campo, rotulo, dica }) => (
          <div key={campo} className="flex flex-col gap-1.5">
            <label
              htmlFor={`santo-${campo}`}
              className="text-sm font-semibold text-texto"
            >
              {rotulo}
            </label>
            <input
              id={`santo-${campo}`}
              maxLength={120}
              value={valores[campo]}
              onChange={(e) => alterar(campo, e.target.value)}
              aria-invalid={erros[campo] ? true : undefined}
              aria-describedby={descrito(campo, Boolean(dica))}
              className={`${CAMPO} h-11`}
            />
            {dica && (
              <p
                id={`santo-${campo}-dica`}
                className="text-xs text-texto-suave"
              >
                {dica}
              </p>
            )}
            {erroDe(campo)}
          </div>
        ))}
      </div>

      <div>
        <SeletorImagem
          rotulo="Retrato"
          inicial={retrato}
          onChange={setRetrato}
          pastaInicial="santos"
        />
        {erroDe("retrato_id")}
      </div>

      <p role="alert" className="min-h-5 text-sm font-medium text-destaque">
        {erros.geral}
      </p>

      <div className="flex flex-wrap gap-2">
        <button
          type="submit"
          disabled={pendente}
          aria-busy={pendente}
          className={BOTAO_PRIMARIO}
        >
          {pendente ? "Salvando…" : "Salvar santo"}
        </button>
        <Link href="/admin/santos" className={BOTAO_SECUNDARIO}>
          Cancelar
        </Link>
      </div>
    </form>
  );
}
