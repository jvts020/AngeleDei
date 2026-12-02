import Image from "next/image";
import { urlImagem, type Imagem as ImagemDados } from "@/lib/dados/imagens";

type Props = {
  imagem: ImagemDados;
  /** Topo em arco do mockup (180px no celular, 220px a partir de md). */
  arco?: boolean;
  /** Padrão: largura total no celular, metade no desktop. */
  sizes?: string;
  /**
   * Imagem principal acima da dobra (LCP, ex.: hero): carrega já e com
   * prioridade alta. No Next 16 isso substitui `priority` (obsoleto); a doc
   * recomenda loading/fetchPriority em vez de `preload` na maioria dos casos.
   */
  prioritaria?: boolean;
  /**
   * Só para o LCP da home (hero): <link rel="preload"> no <head> (com
   * fetchPriority high, que o next/image repassa ao preload), para a
   * imagem começar a baixar antes de o parser chegar ao <body>. Substitui
   * `prioritaria`.
   */
  preload?: boolean;
  /** Qualidade (precisa estar em images.qualities do next.config). */
  quality?: number;
  /**
   * Classes do container. Sem largura/altura no banco a imagem usa `fill`,
   * então o container precisa de tamanho (ex.: `aspect-[4/5]`).
   */
  className?: string;
  /** Enquadramento no corte (object-position). "topo" preserva rostos em retratos. */
  posicao?: "centro" | "topo";
};

const ARCO =
  "overflow-hidden rounded-[180px_180px_12px_12px] md:rounded-[220px_220px_12px_12px]";

export function Imagem({
  imagem,
  arco = false,
  sizes = "(min-width: 768px) 50vw, 100vw",
  prioritaria = false,
  preload = false,
  quality,
  className = "",
  posicao = "centro",
}: Props) {
  const enquadramento = posicao === "topo" ? "object-top" : "object-center";
  const src = urlImagem(imagem.storage_path);
  const temDimensoes = imagem.largura != null && imagem.altura != null;
  const carregamento = preload
    ? ({ preload: true, fetchPriority: "high" } as const)
    : prioritaria
      ? ({ loading: "eager", fetchPriority: "high" } as const)
      : {};
  const container = `${arco ? ARCO : ""} ${className}`.trim();

  if (temDimensoes) {
    return (
      <div className={container}>
        <Image
          src={src}
          alt={imagem.alt}
          width={imagem.largura!}
          height={imagem.altura!}
          sizes={sizes}
          {...carregamento}
          quality={quality}
          className={`block h-full w-full object-cover ${enquadramento}`}
        />
      </div>
    );
  }

  return (
    <div className={`relative ${container}`}>
      <Image
        src={src}
        alt={imagem.alt}
        fill
        sizes={sizes}
        {...carregamento}
        quality={quality}
        className={`object-cover ${enquadramento}`}
      />
    </div>
  );
}
