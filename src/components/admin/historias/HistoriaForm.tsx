"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useTransition,
} from "react";
import { Markdown } from "@/components/ui/Markdown";
import {
  salvarHistoria,
  type DadosHistoria,
  type ErrosHistoria,
} from "@/lib/acoes/historias";
import {
  RESUMO_MAX,
  contarPalavras,
  pendenciasParaPublicar,
  tempoDeLeitura,
  type Status,
} from "@/lib/historias-regras";
import { slugify } from "@/lib/slug";
import { BOTAO_PRIMARIO, BOTAO_SECUNDARIO, CAMPO } from "../estilos";
import { SeletorImagem, type ImagemEscolhida } from "../imagens/SeletorImagem";
import { SeletorTags, type TagEscolhida } from "./SeletorTags";

export type HistoriaInicial = {
  titulo: string;
  slug: string;
  resumo: string;
  corpo_md: string;
  fontes: string;
  status: Status;
  santo_id: number | null;
  capa: ImagemEscolhida | null;
  tags: TagEscolhida[];
  publicado_em: string | null;
};

export const HISTORIA_VAZIA: HistoriaInicial = {
  titulo: "",
  slug: "",
  resumo: "",
  corpo_md: "",
  fontes: "",
  status: "rascunho",
  santo_id: null,
  capa: null,
  tags: [],
  publicado_em: null,
};

const hora = (iso: string) =>
  new Intl.DateTimeFormat("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "America/Sao_Paulo",
  }).format(new Date(iso));

const dataHora = (iso: string) =>
  new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: "America/Sao_Paulo",
  }).format(new Date(iso));

// Só o que é gravado entra na comparação de "alterações não salvas".
function retrato(v: HistoriaInicial) {
  return JSON.stringify({
    ...v,
    capa: v.capa?.id ?? null,
    tags: v.tags.map((t) => slugify(t.nome, 40)).sort(),
    publicado_em: null,
  });
}

/** Editor de história: novo (id = null) e edição usam o mesmo componente. */
export function HistoriaForm({
  id: idInicial = null,
  inicial = HISTORIA_VAZIA,
  santos,
  tags: todasIniciais,
}: {
  id?: number | null;
  inicial?: HistoriaInicial;
  santos: { id: number; nome: string }[];
  tags: { id: number; nome: string }[];
}) {
  const router = useRouter();
  const [id, setId] = useState(idInicial);
  const [v, setV] = useState(inicial);
  const [salvo, setSalvo] = useState(() => retrato(inicial));
  const [statusSalvo, setStatusSalvo] = useState<Status>(inicial.status);
  const [slugSalvo, setSlugSalvo] = useState(inicial.slug);
  const [todasTags, setTodasTags] = useState(todasIniciais);
  const [slugManual, setSlugManual] = useState(idInicial !== null);
  const [aba, setAba] = useState<"escrever" | "previa">("escrever");
  const [erros, setErros] = useState<ErrosHistoria>({});
  const [salvoEm, setSalvoEm] = useState<string | null>(null);
  const [pendente, iniciar] = useTransition();

  const sujo = retrato(v) !== salvo;
  const sujoRef = useRef(sujo);
  useEffect(() => {
    sujoRef.current = sujo;
  }, [sujo]);

  const palavras = useMemo(() => contarPalavras(v.corpo_md), [v.corpo_md]);
  const faltaPublicar = useMemo(() => pendenciasParaPublicar(v), [v]);

  function alterar<K extends keyof HistoriaInicial>(
    campo: K,
    valor: HistoriaInicial[K],
  ) {
    setV((atual) => {
      const novo = { ...atual, [campo]: valor };
      if (campo === "titulo" && !slugManual)
        novo.slug = slugify(String(valor), 100);
      return novo;
    });
    setErros((e) => ({
      ...e,
      [campo]: undefined,
      geral: undefined,
      publicar: undefined,
    }));
  }

  const salvar = useCallback(() => {
    if (pendente) return;
    setErros({});
    const dados: DadosHistoria = {
      titulo: v.titulo,
      slug: v.slug,
      resumo: v.resumo,
      corpo_md: v.corpo_md,
      fontes: v.fontes,
      status: v.status,
      santo_id: v.santo_id,
      capa_id: v.capa?.id ?? null,
      tags: v.tags,
    };
    iniciar(async () => {
      const r = await salvarHistoria(id, dados);
      if (!r.ok) {
        setErros(r.erros);
        return;
      }
      const atualizado: HistoriaInicial = {
        ...v,
        slug: r.slug,
        publicado_em: r.publicado_em,
        tags: r.tags,
      };
      setV(atualizado);
      setSalvo(retrato(atualizado));
      setStatusSalvo(r.status);
      setSlugSalvo(r.slug);
      setSalvoEm(r.salvoEm);
      setTodasTags((ts) => {
        const mapa = new Map(ts.map((t) => [t.id, t]));
        r.tags.forEach((t) => mapa.set(t.id, t));
        return [...mapa.values()].sort((a, b) =>
          a.nome.localeCompare(b.nome, "pt-BR"),
        );
      });
      if (id === null) {
        setId(r.id);
        setSlugManual(true);
        // Passa para a URL de edição sem perder o estado.
        sujoRef.current = false;
        router.replace(`/admin/historias/${r.id}`);
      }
    });
  }, [id, v, pendente, router]);

  // Ctrl+S / Cmd+S salva.
  useEffect(() => {
    function aoTeclar(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        salvar();
      }
    }
    window.addEventListener("keydown", aoTeclar);
    return () => window.removeEventListener("keydown", aoTeclar);
  }, [salvar]);

  // Aviso ao sair com alterações não salvas: fechar/recarregar a aba e
  // clicar em links internos (navegação do Next não dispara beforeunload).
  useEffect(() => {
    function antesDeSair(e: BeforeUnloadEvent) {
      if (!sujoRef.current) return;
      e.preventDefault();
      e.returnValue = "";
    }
    function aoClicar(e: MouseEvent) {
      if (!sujoRef.current || e.defaultPrevented || e.button !== 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element).closest?.("a[href]");
      if (!(a instanceof HTMLAnchorElement) || a.target === "_blank") return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname === location.pathname)
        return;
      if (!window.confirm("Há alterações não salvas. Sair mesmo assim?")) {
        e.preventDefault();
        e.stopPropagation();
      }
    }
    window.addEventListener("beforeunload", antesDeSair);
    document.addEventListener("click", aoClicar, true);
    return () => {
      window.removeEventListener("beforeunload", antesDeSair);
      document.removeEventListener("click", aoClicar, true);
    };
  }, []);

  const descrito = (campo: keyof ErrosHistoria, ...extras: string[]) =>
    [erros[campo] ? `h-${campo}-erro` : "", ...extras]
      .filter(Boolean)
      .join(" ") || undefined;
  const erroDe = (campo: keyof ErrosHistoria) =>
    erros[campo] ? (
      <p id={`h-${campo}-erro`} className="text-sm font-medium text-destaque">
        {erros[campo]}
      </p>
    ) : null;

  const resumoRestante = RESUMO_MAX - v.resumo.length;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        salvar();
      }}
      noValidate
      className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]"
    >
      {/* Coluna principal */}
      <div className="flex min-w-0 flex-col gap-5">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="h-titulo"
            className="text-sm font-semibold text-texto"
          >
            Título <span aria-hidden="true">*</span>
          </label>
          <input
            id="h-titulo"
            value={v.titulo}
            maxLength={200}
            onChange={(e) => alterar("titulo", e.target.value)}
            aria-invalid={erros.titulo ? true : undefined}
            aria-describedby={descrito("titulo")}
            className={`${CAMPO} h-12 font-serif text-xl`}
          />
          {erroDe("titulo")}
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="h-slug" className="text-sm font-semibold text-texto">
            Endereço (slug) <span aria-hidden="true">*</span>
          </label>
          <div className="flex items-center gap-1 text-sm text-texto-suave">
            <span aria-hidden="true" className="shrink-0 font-mono">
              /historias/
            </span>
            <input
              id="h-slug"
              value={v.slug}
              maxLength={100}
              onChange={(e) => {
                setSlugManual(true);
                alterar("slug", e.target.value);
              }}
              aria-invalid={erros.slug ? true : undefined}
              aria-describedby={descrito("slug", "h-slug-dica")}
              className={`${CAMPO} h-11 min-w-0 flex-1 font-mono text-sm`}
            />
          </div>
          <p id="h-slug-dica" className="text-xs text-texto-suave">
            Gerado a partir do título; minúsculas, números e hífen.
          </p>
          {erroDe("slug")}
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-end justify-between gap-2">
            <label
              htmlFor="h-resumo"
              className="text-sm font-semibold text-texto"
            >
              Resumo
            </label>
            <span
              id="h-resumo-contador"
              className={`text-xs tabular-nums ${resumoRestante < 20 ? "font-semibold text-destaque" : "text-texto-suave"}`}
            >
              {v.resumo.length}/{RESUMO_MAX}
            </span>
          </div>
          <textarea
            id="h-resumo"
            rows={3}
            maxLength={RESUMO_MAX}
            value={v.resumo}
            onChange={(e) => alterar("resumo", e.target.value)}
            aria-invalid={erros.resumo ? true : undefined}
            aria-describedby={descrito("resumo", "h-resumo-contador")}
            className={`${CAMPO} py-2`}
          />
          {erroDe("resumo")}
        </div>

        {/* Corpo: abas Escrever / Pré-visualizar */}
        <div className="flex flex-col gap-1.5">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <span
              id="h-corpo-rotulo"
              className="text-sm font-semibold text-texto"
            >
              Corpo (Markdown)
            </span>
            <div
              role="tablist"
              aria-labelledby="h-corpo-rotulo"
              className="flex gap-1"
            >
              {(["escrever", "previa"] as const).map((a) => (
                <button
                  key={a}
                  type="button"
                  role="tab"
                  id={`h-aba-${a}`}
                  aria-selected={aba === a}
                  aria-controls={`h-painel-${a}`}
                  onClick={() => setAba(a)}
                  className={`min-h-11 rounded-full px-4 text-sm font-semibold transition-colors ${
                    aba === a
                      ? "bg-titulo text-superficie"
                      : "text-texto-suave hover:bg-superficie-alt"
                  }`}
                >
                  {a === "escrever" ? "Escrever" : "Pré-visualizar"}
                </button>
              ))}
            </div>
          </div>
          <div
            id="h-painel-escrever"
            role="tabpanel"
            aria-labelledby="h-aba-escrever"
            hidden={aba !== "escrever"}
          >
            <label htmlFor="h-corpo" className="sr-only">
              Corpo da história em Markdown
            </label>
            <textarea
              id="h-corpo"
              value={v.corpo_md}
              onChange={(e) => alterar("corpo_md", e.target.value)}
              aria-invalid={erros.corpo_md ? true : undefined}
              aria-describedby={descrito("corpo_md", "h-corpo-dica")}
              spellCheck
              className={`${CAMPO} min-h-[60vh] resize-y py-3 font-mono text-[15px] leading-relaxed`}
            />
          </div>
          <div
            id="h-painel-previa"
            role="tabpanel"
            aria-labelledby="h-aba-previa"
            hidden={aba !== "previa"}
            className="min-h-[60vh] rounded-lg border border-borda bg-superficie px-5 py-6 md:px-8"
          >
            {v.corpo_md.trim() ? (
              <Markdown>{v.corpo_md}</Markdown>
            ) : (
              <p className="text-sm text-texto-suave">
                Nada para pré-visualizar ainda.
              </p>
            )}
          </div>
          <p
            id="h-corpo-dica"
            className="text-xs tabular-nums text-texto-suave"
          >
            {palavras.toLocaleString("pt-BR")}{" "}
            {palavras === 1 ? "palavra" : "palavras"} · ~
            {tempoDeLeitura(v.corpo_md)} min de leitura · ## título, &gt;
            citação, **negrito**, *itálico*, - lista, [link](https://…)
          </p>
          {erroDe("corpo_md")}
        </div>
      </div>

      {/* Coluna lateral */}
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

          {v.publicado_em && (
            <p className="text-xs text-texto-suave">
              Publicada em {dataHora(v.publicado_em)}
            </p>
          )}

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
              href={`/historias/${slugSalvo}`}
              target="_blank"
              rel="noopener noreferrer"
              className={BOTAO_SECUNDARIO}
            >
              Ver no site ↗
            </a>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-end justify-between gap-2">
            <label
              htmlFor="h-santo"
              className="text-sm font-semibold text-texto"
            >
              Santo
            </label>
            <Link
              href="/admin/santos/novo"
              target="_blank"
              className="inline-flex min-h-11 items-center text-xs font-medium text-texto-suave hover:text-destaque"
            >
              Novo santo ↗
            </Link>
          </div>
          <select
            id="h-santo"
            value={v.santo_id ?? ""}
            onChange={(e) =>
              alterar(
                "santo_id",
                e.target.value ? Number(e.target.value) : null,
              )
            }
            className={`${CAMPO} h-11`}
          >
            <option value="">Nenhum</option>
            {santos.map((s) => (
              <option key={s.id} value={s.id}>
                {s.nome}
              </option>
            ))}
          </select>
        </div>

        <SeletorImagem
          rotulo="Capa"
          inicial={v.capa}
          onChange={(img) => alterar("capa", img)}
          pastaInicial="historias"
        />

        <div>
          <SeletorTags
            todas={todasTags}
            valor={v.tags}
            onChange={(t) => alterar("tags", t)}
          />
          {erroDe("tags")}
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="h-fontes"
            className="text-sm font-semibold text-texto"
          >
            Fontes{" "}
            <span className="font-normal text-texto-suave">
              (obrigatório para publicar)
            </span>
          </label>
          <textarea
            id="h-fontes"
            rows={5}
            maxLength={4000}
            value={v.fontes}
            onChange={(e) => alterar("fontes", e.target.value)}
            aria-invalid={erros.fontes ? true : undefined}
            aria-describedby={descrito("fontes", "h-fontes-dica")}
            className={`${CAMPO} py-2 text-sm`}
          />
          <p id="h-fontes-dica" className="text-xs text-texto-suave">
            Livros, documentos e links que sustentam os fatos narrados. Uma por
            linha.
          </p>
          {erroDe("fontes")}
        </div>
      </aside>
    </form>
  );
}
