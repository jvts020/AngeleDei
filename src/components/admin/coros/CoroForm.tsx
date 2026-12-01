"use client";

import Link from "next/link";
import {
  useEffect,
  useRef,
  useState,
  useTransition,
  type FormEvent,
} from "react";
import { salvarCoro, type ErrosCoro } from "@/lib/acoes/coros";
import { EditorMarkdown } from "../EditorMarkdown";
import { BOTAO_PRIMARIO, BOTAO_SECUNDARIO } from "../estilos";
import { SeletorImagem, type ImagemEscolhida } from "../imagens/SeletorImagem";
import { useEditorProtegido } from "../useEditorProtegido";

/** Edição de um coro: descrição em Markdown e imagem. */
export function CoroForm({
  id,
  inicial,
}: {
  id: number;
  inicial: { descricao_md: string; imagem: ImagemEscolhida | null };
}) {
  const [descricao, setDescricao] = useState(inicial.descricao_md);
  const [imagem, setImagem] = useState(inicial.imagem);
  const [erros, setErros] = useState<ErrosCoro>({});
  const [pendente, iniciar] = useTransition();

  const sujo =
    descricao !== inicial.descricao_md ||
    (imagem?.id ?? null) !== (inicial.imagem?.id ?? null);
  const salvarAtual = useRef<() => void>(() => {});
  const sujoRef = useEditorProtegido(sujo, () => salvarAtual.current());

  function salvar() {
    if (pendente) return;
    setErros({});
    iniciar(async () => {
      // Em caso de sucesso a ação redireciona para a lista.
      sujoRef.current = false;
      const r = await salvarCoro(id, {
        descricao_md: descricao,
        imagem_id: imagem?.id ?? null,
      });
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
      <EditorMarkdown
        rotulo="Descrição (Markdown)"
        valor={descricao}
        onChange={(t) => {
          setDescricao(t);
          setErros((e) => ({ ...e, descricao_md: undefined }));
        }}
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
