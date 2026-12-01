"use client";

import { useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useTransition,
} from "react";
import {
  salvarCatequese,
  type DadosCatequese,
  type ErrosCatequese,
} from "@/lib/acoes/catequeses";
import {
  ORDEM_MAX,
  RESUMO_MAX_CATEQUESE,
  pendenciasCatequese,
} from "@/lib/catequese-regras";
import type { Status } from "@/lib/historias-regras";
import { slugify } from "@/lib/slug";
import { EditorMarkdown } from "../EditorMarkdown";
import { BOTAO_PRIMARIO, BOTAO_SECUNDARIO, CAMPO } from "../estilos";
import { SeletorImagem, type ImagemEscolhida } from "../imagens/SeletorImagem";
import { useEditorProtegido } from "../useEditorProtegido";

export type CatequeseInicial = Omit<DadosCatequese, "capa_id"> & {
  capa: ImagemEscolhida | null;
};

const hora = (iso: string) =>
  new Intl.DateTimeFormat("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "America/Sao_Paulo",
  }).format(new Date(iso));

function retrato(v: CatequeseInicial) {
  return JSON.stringify({ ...v, capa: v.capa?.id ?? null });
}

/** Editor de lição de catequese: novo (id = null) e edição. */
export function CatequeseForm({
  id: idInicial = null,
  inicial,
}: {
  id?: number | null;
  inicial: CatequeseInicial;
}) {
  const router = useRouter();
  const [id, setId] = useState(idInicial);
  const [v, setV] = useState(inicial);
  const [salvo, setSalvo] = useState(() => retrato(inicial));
  const [statusSalvo, setStatusSalvo] = useState<Status>(inicial.status);
  const [slugSalvo, setSlugSalvo] = useState(inicial.slug);
  const [slugManual, setSlugManual] = useState(idInicial !== null);
  const [erros, setErros] = useState<ErrosCatequese>({});
  const [salvoEm, setSalvoEm] = useState<string | null>(null);
  const [pendente, iniciar] = useTransition();

  const sujo = retrato(v) !== salvo;
  const salvarAtual = useRef<() => void>(() => {});
  const sujoRef = useEditorProtegido(sujo, () => salvarAtual.current());
  const faltaPublicar = useMemo(() => pendenciasCatequese(v), [v]);

  function alterar<K extends keyof CatequeseInicial>(
    campo: K,
    valor: CatequeseInicial[K],
  ) {
    setV((atual) => {
      const novo = { ...atual, [campo]: valor };
      if (campo === "titulo" && !slugManual)
        novo.slug = slugify(String(valor), 100);
      return novo;
    });
    setErros((e) => ({
      ...e,
      [campo === "capa" ? "capa_id" : campo]: undefined,
      geral: undefined,
      publicar: undefined,
    }));
  }

  const salvar = useCallback(() => {
    if (pendente) return;
    setErros({});
    const { capa, ...resto } = v;
    iniciar(async () => {
      const r = await salvarCatequese(id, {
        ...resto,
        capa_id: capa?.id ?? null,
      });
      if (!r.ok) {
        setErros(r.erros);
        return;
      }
      const atualizado = { ...v, slug: r.slug };
      setV(atualizado);
      setSalvo(retrato(atualizado));
      setStatusSalvo(r.status);
      setSlugSalvo(r.slug);
      setSalvoEm(r.salvoEm);
      if (id === null) {
        setId(r.id);
        setSlugManual(true);
        sujoRef.current = false;
        router.replace(`/admin/catequeses/${r.id}`);
      }
    });
  }, [id, v, pendente, router, sujoRef]);

  useEffect(() => {
    salvarAtual.current = salvar;
  }, [salvar]);

  const descrito = (campo: keyof ErrosCatequese, ...extras: string[]) =>
    [erros[campo] ? `c-${campo}-erro` : "", ...extras]
      .filter(Boolean)
      .join(" ") || undefined;
  const erroDe = (campo: keyof ErrosCatequese) =>
    erros[campo] ? (
      <p id={`c-${campo}-erro`} className="text-sm font-medium text-destaque">
        {erros[campo]}
      </p>
    ) : null;

  const resumoRestante = RESUMO_MAX_CATEQUESE - v.resumo.length;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        salvar();
      }}
      noValidate
      className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]"
    >
      <div className="flex min-w-0 flex-col gap-5">
        <div className="grid gap-5 sm:grid-cols-[120px_minmax(0,1fr)]">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="c-ordem"
              className="text-sm font-semibold text-texto"
            >
              Ordem <span aria-hidden="true">*</span>
            </label>
            <input
              id="c-ordem"
              type="number"
              inputMode="numeric"
              min={1}
              max={ORDEM_MAX}
              value={Number.isNaN(v.ordem) ? "" : v.ordem}
              onChange={(e) => alterar("ordem", e.target.valueAsNumber)}
              aria-invalid={erros.ordem ? true : undefined}
              aria-describedby={descrito("ordem")}
              className={`${CAMPO} h-12 tabular-nums`}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="c-titulo"
              className="text-sm font-semibold text-texto"
            >
              Título <span aria-hidden="true">*</span>
            </label>
            <input
              id="c-titulo"
              value={v.titulo}
              maxLength={200}
              onChange={(e) => alterar("titulo", e.target.value)}
              aria-invalid={erros.titulo ? true : undefined}
              aria-describedby={descrito("titulo")}
              className={`${CAMPO} h-12 font-serif text-xl`}
            />
          </div>
        </div>
        {erroDe("ordem")}
        {erroDe("titulo")}

        <div className="flex flex-col gap-1.5">
          <label htmlFor="c-slug" className="text-sm font-semibold text-texto">
            Endereço (slug) <span aria-hidden="true">*</span>
          </label>
          <div className="flex items-center gap-1 text-sm text-texto-suave">
            <span aria-hidden="true" className="shrink-0 font-mono">
              /catequese/
            </span>
            <input
              id="c-slug"
              value={v.slug}
              maxLength={100}
              onChange={(e) => {
                setSlugManual(true);
                alterar("slug", e.target.value);
              }}
              aria-invalid={erros.slug ? true : undefined}
              aria-describedby={descrito("slug")}
              className={`${CAMPO} h-11 min-w-0 flex-1 font-mono text-sm`}
            />
          </div>
          {erroDe("slug")}
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-end justify-between gap-2">
            <label
              htmlFor="c-resumo"
              className="text-sm font-semibold text-texto"
            >
              Resumo
            </label>
            <span
              id="c-resumo-contador"
              className={`text-xs tabular-nums ${resumoRestante < 20 ? "font-semibold text-destaque" : "text-texto-suave"}`}
            >
              {v.resumo.length}/{RESUMO_MAX_CATEQUESE}
            </span>
          </div>
          <textarea
            id="c-resumo"
            rows={3}
            maxLength={RESUMO_MAX_CATEQUESE}
            value={v.resumo}
            onChange={(e) => alterar("resumo", e.target.value)}
            aria-invalid={erros.resumo ? true : undefined}
            aria-describedby={descrito("resumo", "c-resumo-contador")}
            className={`${CAMPO} py-2`}
          />
          {erroDe("resumo")}
        </div>

        <EditorMarkdown
          valor={v.corpo_md}
          onChange={(t) => alterar("corpo_md", t)}
          erro={erros.corpo_md}
        />
      </div>

      <aside className="flex flex-col gap-6 lg:sticky lg:top-6 lg:self-start">
        <div className="flex flex-col gap-3 rounded-xl border border-borda bg-superficie p-4">
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-1.5 text-sm font-semibold text-texto">
              Status
            </legend>
            {(["rascunho", "publicado"] as const).map((s) => (
              <label
                key={s}
                className="flex min-h-11 cursor-pointer items-center gap-3 text-sm text-texto"
              >
                <input
                  type="radio"
                  name="status"
                  value={s}
                  checked={v.status === s}
                  onChange={() => alterar("status", s)}
                  className="h-4 w-4 accent-destaque"
                />
                {s === "rascunho" ? "Rascunho" : "Publicado"}
              </label>
            ))}
          </fieldset>

          {v.status === "publicado" && faltaPublicar.length > 0 && (
            <div className="rounded-lg border border-destaque p-3 text-sm">
              <p className="font-semibold text-destaque">
                Falta para publicar:
              </p>
              <ul className="mt-1 list-disc pl-5 text-texto">
                {faltaPublicar.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            </div>
          )}
          {erroDe("publicar")}

          <button
            type="submit"
            disabled={pendente}
            aria-busy={pendente}
            className={BOTAO_PRIMARIO}
          >
            {pendente ? "Salvando…" : "Salvar"}
          </button>
          <p
            role="status"
            aria-live="polite"
            className="text-center text-xs text-texto-suave"
          >
            {pendente
              ? "Salvando…"
              : sujo
                ? "Alterações não salvas · Ctrl+S salva"
                : salvoEm
                  ? `Salvo às ${hora(salvoEm)}`
                  : id
                    ? "Sem alterações"
                    : ""}
          </p>
          {erros.geral && (
            <p role="alert" className="text-sm font-medium text-destaque">
              {erros.geral}
            </p>
          )}
          {id && statusSalvo === "publicado" && (
            <a
              href={`/catequese/${slugSalvo}`}
              target="_blank"
              rel="noopener noreferrer"
              className={BOTAO_SECUNDARIO}
            >
              Ver no site ↗
            </a>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="c-cic" className="text-sm font-semibold text-texto">
            Referências no Catecismo
          </label>
          <input
            id="c-cic"
            value={v.referencias_cic}
            maxLength={300}
            placeholder="§328–336"
            onChange={(e) => alterar("referencias_cic", e.target.value)}
            aria-invalid={erros.referencias_cic ? true : undefined}
            aria-describedby={descrito("referencias_cic", "c-cic-dica")}
            className={`${CAMPO} h-11`}
          />
          <p id="c-cic-dica" className="text-xs text-texto-suave">
            Parágrafos do CIC tratados na lição. Ex.: §328–336, §350.
          </p>
          {erroDe("referencias_cic")}
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="c-fontes"
            className="text-sm font-semibold text-texto"
          >
            Fontes
          </label>
          <textarea
            id="c-fontes"
            rows={6}
            maxLength={4000}
            value={v.fontes}
            onChange={(e) => alterar("fontes", e.target.value)}
            aria-invalid={erros.fontes ? true : undefined}
            aria-describedby={descrito("fontes", "c-fontes-dica")}
            className={`${CAMPO} py-2 text-sm`}
          />
          <p id="c-fontes-dica" className="text-xs text-texto-suave">
            Uma fonte por linha. Links (https://…) viram links na página.
          </p>
          {erroDe("fontes")}
        </div>

        <div>
          <SeletorImagem
            rotulo="Capa"
            inicial={v.capa}
            onChange={(img) => alterar("capa", img)}
            pastaInicial="catequese"
          />
          {erroDe("capa_id")}
        </div>
      </aside>
    </form>
  );
}
