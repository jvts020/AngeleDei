"use client";

import Link from "next/link";
import {
  useEffect,
  useRef,
  useState,
  useTransition,
  type FormEvent,
} from "react";
import { salvarCoro, type DadosCoro, type ErrosCoro } from "@/lib/acoes/coros";
import { EditorMarkdown } from "../EditorMarkdown";
import { BOTAO_PRIMARIO, BOTAO_SECUNDARIO, CAMPO } from "../estilos";
import { SeletorImagem, type ImagemEscolhida } from "../imagens/SeletorImagem";
import { useEditorProtegido } from "../useEditorProtegido";

type Textos = Omit<DadosCoro, "imagem_id">;
type Inicial = Textos & { imagem: ImagemEscolhida | null };

const CAMPOS: {
  campo: keyof Omit<Textos, "descricao_md">;
  rotulo: string;
  dica: string;
  linhas?: number;
  max: number;
}[] = [
  {
    campo: "significado",
    rotulo: "Significado",
    dica: "Etimologia do nome. Ex.: “Os que ardem” — do hebraico saraph.",
    max: 300,
  },
  {
    campo: "missao",
    rotulo: "Missão",
    dica: "Texto corrido sobre a missão do coro (aparece em fonte de leitura).",
    linhas: 6,
    max: 2000,
  },
  {
    campo: "referencias",
    rotulo: "Na Escritura",
    dica: "Citações separadas por ponto e vírgula. Ex.: Ef 1,21; Cl 1,16",
    max: 300,
  },
  {
    campo: "frase",
    rotulo: "Em uma frase",
    dica: "Frase curta que resume o coro (aparece no mapa e em destaque).",
    max: 160,
  },
];

/** Edição de um coro: conteúdo estruturado, "Para saber mais" e imagem. */
export function CoroForm({ id, inicial }: { id: number; inicial: Inicial }) {
  const [v, setV] = useState<Textos>({
    significado: inicial.significado,
    missao: inicial.missao,
    referencias: inicial.referencias,
    frase: inicial.frase,
    descricao_md: inicial.descricao_md,
  });
  const [imagem, setImagem] = useState(inicial.imagem);
  const [erros, setErros] = useState<ErrosCoro>({});
  const [pendente, iniciar] = useTransition();

  const sujo =
    (Object.keys(v) as (keyof Textos)[]).some((k) => v[k] !== inicial[k]) ||
    (imagem?.id ?? null) !== (inicial.imagem?.id ?? null);
  const salvarAtual = useRef<() => void>(() => {});
  const sujoRef = useEditorProtegido(sujo, () => salvarAtual.current());

  function alterar(campo: keyof Textos, valor: string) {
    setV((atual) => ({ ...atual, [campo]: valor }));
    setErros((e) => ({ ...e, [campo]: undefined, geral: undefined }));
  }

  function salvar() {
    if (pendente) return;
    setErros({});
    iniciar(async () => {
      // Em caso de sucesso a ação redireciona para a lista.
      sujoRef.current = false;
      const r = await salvarCoro(id, { ...v, imagem_id: imagem?.id ?? null });
      sujoRef.current = true;
      setErros(r.erros);
    });
  }
  // Ctrl+S usa sempre a versão mais recente de salvar.
  useEffect(() => {
    salvarAtual.current = salvar;
  });

  function enviar(e: FormEvent) {
    e.preventDefault();
    salvar();
  }

  return (
    <form onSubmit={enviar} noValidate className="flex flex-col gap-6">
      {CAMPOS.map(({ campo, rotulo, dica, linhas, max }) => {
        const idCampo = `coro-${campo}`;
        const props = {
          id: idCampo,
          value: v[campo],
          maxLength: max,
          onChange: (e: { target: { value: string } }) =>
            alterar(campo, e.target.value),
          "aria-invalid": erros[campo] ? true : undefined,
          "aria-describedby": [
            `${idCampo}-dica`,
            erros[campo] ? `${idCampo}-erro` : "",
          ]
            .filter(Boolean)
            .join(" "),
        };
        return (
          <div key={campo} className="flex flex-col gap-1.5">
            <label
              htmlFor={idCampo}
              className="text-sm font-semibold text-texto"
            >
              {rotulo}
            </label>
            {linhas ? (
              <textarea
                {...props}
                rows={linhas}
                className={`${CAMPO} py-2 font-leitura leading-relaxed`}
              />
            ) : (
              <input {...props} className={`${CAMPO} h-11`} />
            )}
            <p id={`${idCampo}-dica`} className="text-xs text-texto-suave">
              {dica}
            </p>
            {erros[campo] && (
              <p
                id={`${idCampo}-erro`}
                className="text-sm font-medium text-destaque"
              >
                {erros[campo]}
              </p>
            )}
          </div>
        );
      })}

      <EditorMarkdown
        rotulo="Para saber mais (Markdown, opcional)"
        valor={v.descricao_md}
        onChange={(t) => alterar("descricao_md", t)}
        erro={erros.descricao_md}
        curto
      />

      <div>
        <SeletorImagem
          rotulo="Imagem"
          inicial={imagem}
          onChange={setImagem}
          pastaInicial="coros"
        />
        {erros.imagem_id && (
          <p className="mt-1.5 text-sm font-medium text-destaque">
            {erros.imagem_id}
          </p>
        )}
      </div>

      <p role="alert" className="min-h-5 text-sm font-medium text-destaque">
        {erros.geral}
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="submit"
          disabled={pendente}
          aria-busy={pendente}
          className={BOTAO_PRIMARIO}
        >
          {pendente ? "Salvando…" : "Salvar coro"}
        </button>
        <Link href="/admin/coros" className={BOTAO_SECUNDARIO}>
          Cancelar
        </Link>
        <span role="status" className="text-xs text-texto-suave">
          {sujo ? "Alterações não salvas · Ctrl+S salva" : ""}
        </span>
      </div>
    </form>
  );
}
