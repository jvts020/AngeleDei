"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { criarImagem } from "@/lib/acoes/imagens";
import {
  BUCKET_IMAGENS,
  CHAVE_MAX,
  LADO_MAXIMO,
  PASTAS,
  QUALIDADE,
} from "@/lib/imagens-config";
import { createClient } from "@/lib/supabase/client";
import { BOTAO_PRIMARIO, CAMPO } from "../estilos";

const TIPOS_ACEITOS = "image/jpeg,image/png,image/webp,image/avif";
const TAMANHO_MAXIMO = 30 * 1024 * 1024; // 30 MB do arquivo original

const ETAPAS = [
  "Otimizando a imagem…",
  "Enviando o arquivo…",
  "Salvando os dados…",
];

/** "São Miguel (1).JPG" → "sao-miguel-1" */
function slugDoArquivo(nome: string): string {
  const base = nome.replace(/\.[^.]+$/, "");
  const slug = base
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 50)
    .replace(/-+$/g, "");
  return slug || "imagem";
}

/** 6 caracteres hexadecimais aleatórios, ex.: "3f9a1c". */
function sufixoAleatorio(): string {
  return crypto.randomUUID().replace(/-/g, "").slice(0, 6);
}

type Otimizada = {
  blob: Blob;
  largura: number;
  altura: number;
  extensao: "webp" | "jpg";
};

/** Redimensiona (máx. 2560px no maior lado) e converte para WebP 0,85. */
async function otimizar(arquivo: File): Promise<Otimizada> {
  const bitmap = await createImageBitmap(arquivo, {
    imageOrientation: "from-image",
  });
  const escala = Math.min(
    1,
    LADO_MAXIMO / Math.max(bitmap.width, bitmap.height),
  );
  const largura = Math.round(bitmap.width * escala);
  const altura = Math.round(bitmap.height * escala);

  const canvas = document.createElement("canvas");
  canvas.width = largura;
  canvas.height = altura;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas");
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bitmap, 0, 0, largura, altura);
  bitmap.close();

  const gerar = (tipo: string) =>
    new Promise<Blob | null>((ok) => canvas.toBlob(ok, tipo, QUALIDADE));

  const webp = await gerar("image/webp");
  if (webp && webp.type === "image/webp") {
    return { blob: webp, largura, altura, extensao: "webp" };
  }
  // Safari não gera WebP no canvas: cai para JPEG com a mesma qualidade.
  const jpeg = await gerar("image/jpeg");
  if (!jpeg) throw new Error("toBlob");
  return { blob: jpeg, largura, altura, extensao: "jpg" };
}

function formatarTamanho(bytes: number) {
  return bytes < 1024 * 1024
    ? `${Math.round(bytes / 1024)} KB`
    : `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export function EnviarImagemForm() {
  const router = useRouter();
  const [arquivo, setArquivo] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [dimensoes, setDimensoes] = useState<{ w: number; h: number } | null>(
    null,
  );
  const [etapa, setEtapa] = useState<number | null>(null); // 0..2 durante o envio
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");
  const previewAtual = useRef<string | null>(null);

  // Libera a URL temporária do preview.
  useEffect(
    () => () => {
      if (previewAtual.current) URL.revokeObjectURL(previewAtual.current);
    },
    [],
  );

  function escolherArquivo(f: File | null) {
    setErro("");
    setDimensoes(null);
    if (previewAtual.current) URL.revokeObjectURL(previewAtual.current);
    previewAtual.current = null;
    setPreview(null);
    setArquivo(null);
    if (!f) return;
    if (!TIPOS_ACEITOS.split(",").includes(f.type)) {
      setErro("Formato não aceito. Use JPEG, PNG, WebP ou AVIF.");
      return;
    }
    if (f.size > TAMANHO_MAXIMO) {
      setErro("Arquivo muito grande (máximo 30 MB).");
      return;
    }
    const url = URL.createObjectURL(f);
    previewAtual.current = url;
    setPreview(url);
    setArquivo(f);
  }

  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErro("");
    setSucesso("");
    const form = new FormData(e.currentTarget);
    const pasta = String(form.get("pasta") ?? "");
    const alt = String(form.get("alt") ?? "").trim();
    const titulo = String(form.get("titulo") ?? "").trim();
    const chave = String(form.get("chave") ?? "")
      .trim()
      .toLowerCase();

    if (!arquivo) return setErro("Escolha um arquivo de imagem.");
    if (!(PASTAS as readonly string[]).includes(pasta))
      return setErro("Escolha a pasta.");
    if (!alt) return setErro("Preencha o texto alternativo.");

    const supabase = createClient();
    let caminho = "";
    try {
      setEtapa(0);
      const otimizada = await otimizar(arquivo);

      setEtapa(1);
      caminho = `${pasta}/${slugDoArquivo(arquivo.name)}-${sufixoAleatorio()}.${otimizada.extensao}`;
      const { error: eUpload } = await supabase.storage
        .from(BUCKET_IMAGENS)
        .upload(caminho, otimizada.blob, {
          contentType: otimizada.blob.type,
          cacheControl: "31536000",
          upsert: false,
        });
      if (eUpload) {
        caminho = "";
        const msg = eUpload.message.toLowerCase();
        throw new Error(
          msg.includes("row-level security") || msg.includes("unauthorized")
            ? "Sem permissão para enviar. Sua conta precisa ser editor ou administrador."
            : "Não foi possível enviar o arquivo. Verifique a conexão e tente de novo.",
        );
      }

      setEtapa(2);
      const resultado = await criarImagem({
        storage_path: caminho,
        alt,
        titulo,
        chave,
        largura: otimizada.largura,
        altura: otimizada.altura,
      });
      if (!resultado.ok) throw new Error(resultado.erro);

      setSucesso(
        `Imagem enviada (${otimizada.largura}×${otimizada.altura}, ${formatarTamanho(otimizada.blob.size)}).`,
      );
      router.push(`/admin/imagens/${resultado.id}`);
      router.refresh();
    } catch (falha) {
      // Se o arquivo subiu mas o registro falhou, remove o arquivo.
      if (caminho)
        await supabase.storage.from(BUCKET_IMAGENS).remove([caminho]);
      setErro(
        falha instanceof Error &&
          falha.message &&
          !["canvas", "toBlob"].includes(falha.message)
          ? falha.message
          : "Não foi possível processar esta imagem. Tente outro arquivo.",
      );
      setEtapa(null);
    }
  }

  const enviando = etapa !== null && !sucesso;

  return (
    <form onSubmit={enviar} noValidate className="mt-6 flex flex-col gap-5">
      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="img-arquivo"
          className="text-sm font-semibold text-texto"
        >
          Arquivo
        </label>
        <input
          id="img-arquivo"
          type="file"
          accept={TIPOS_ACEITOS}
          disabled={enviando}
          onChange={(e) => escolherArquivo(e.target.files?.[0] ?? null)}
          className="block w-full text-sm text-texto file:mr-3 file:min-h-11 file:rounded-full file:border file:border-borda file:bg-superficie file:px-4 file:text-sm file:font-semibold file:text-titulo hover:file:border-destaque"
        />
        {preview && (
          <div className="mt-2 flex items-start gap-4 rounded-xl border border-borda bg-superficie p-3">
            {/* Preview local (blob:), por isso <img> e não next/image. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={preview}
              alt=""
              className="h-32 w-32 shrink-0 rounded-lg bg-superficie-alt object-contain"
              onLoad={(e) =>
                setDimensoes({
                  w: e.currentTarget.naturalWidth,
                  h: e.currentTarget.naturalHeight,
                })
              }
            />
            <div className="min-w-0 text-sm text-texto-suave">
              <p className="truncate font-medium text-texto">{arquivo?.name}</p>
              <p>{arquivo && formatarTamanho(arquivo.size)}</p>
              {dimensoes && (
                <p className="tabular-nums">
                  {dimensoes.w}×{dimensoes.h}px
                  {Math.max(dimensoes.w, dimensoes.h) > LADO_MAXIMO &&
                    ` → será reduzida para ${LADO_MAXIMO}px no maior lado`}
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="img-pasta" className="text-sm font-semibold text-texto">
          Pasta
        </label>
        <select
          id="img-pasta"
          name="pasta"
          defaultValue=""
          required
          disabled={enviando}
          className={`${CAMPO} h-11`}
        >
          <option value="" disabled>
            Escolha…
          </option>
          {PASTAS.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="img-alt" className="text-sm font-semibold text-texto">
          Texto alternativo{" "}
          <span className="font-normal text-texto-suave">(obrigatório)</span>
        </label>
        <textarea
          id="img-alt"
          name="alt"
          rows={3}
          required
          maxLength={500}
          disabled={enviando}
          aria-describedby="img-alt-dica"
          className={`${CAMPO} py-2`}
        />
        <p id="img-alt-dica" className="text-xs text-texto-suave">
          Descreva a imagem para quem não pode vê-la. Ex.: “Anjo da guarda
          conduzindo uma criança por um caminho”.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="img-titulo"
            className="text-sm font-semibold text-texto"
          >
            Título{" "}
            <span className="font-normal text-texto-suave">(opcional)</span>
          </label>
          <input
            id="img-titulo"
            name="titulo"
            maxLength={200}
            disabled={enviando}
            className={`${CAMPO} h-11`}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="img-chave"
            className="text-sm font-semibold text-texto"
          >
            Chave{" "}
            <span className="font-normal text-texto-suave">(opcional)</span>
          </label>
          <input
            id="img-chave"
            name="chave"
            maxLength={CHAVE_MAX}
            disabled={enviando}
            aria-describedby="img-chave-dica"
            className={`${CAMPO} h-11`}
          />
          <p id="img-chave-dica" className="text-xs text-texto-suave">
            Posição fixa no site, ex.: hero-home. Minúsculas, números e hífen.
          </p>
        </div>
      </div>

      {etapa !== null && (
        <div className="flex flex-col gap-1.5">
          <progress
            max={ETAPAS.length}
            value={sucesso ? ETAPAS.length : etapa + 0.5}
            aria-label="Progresso do envio"
            className="h-2 w-full overflow-hidden rounded-full [&::-moz-progress-bar]:bg-destaque [&::-webkit-progress-bar]:bg-superficie-alt [&::-webkit-progress-value]:bg-destaque"
          />
          <p className="text-xs text-texto-suave">
            Etapa {Math.min(etapa + 1, ETAPAS.length)} de {ETAPAS.length}
          </p>
        </div>
      )}

      <p
        role="status"
        aria-live="polite"
        className="min-h-5 text-sm font-medium text-texto"
      >
        {sucesso || (enviando && etapa !== null ? ETAPAS[etapa] : "")}
      </p>
      {erro && (
        <p role="alert" className="-mt-3 text-sm font-medium text-destaque">
          {erro}
        </p>
      )}

      <div>
        <button
          type="submit"
          disabled={enviando}
          aria-busy={enviando}
          className={BOTAO_PRIMARIO}
        >
          {enviando ? "Enviando…" : "Enviar imagem"}
        </button>
      </div>
    </form>
  );
}
