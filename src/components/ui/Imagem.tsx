import Image from "next/image";
import { urlImagem, type Imagem as ImagemDados } from "@/lib/dados/imagens";

type Props = {
  imagem: ImagemDados;
  /** Topo em arco do mockup (180px no celular, 220px a partir de md). */
  arco?: boolean;
  /** Padrão: largura total no celular, metade no desktop. */
  sizes?: string;
  /** Pré-carrega (use só na imagem principal acima da dobra, ex.: hero). */
  preload?: boolean;
  /**
   * Classes do container. Sem largura/altura no banco a imagem usa `fill`,
   * então o container precisa de tamanho (ex.: `aspect-[4/5]`).
   */
  className?: string;
};

const ARCO =
  "overflow-hidden rounded-[180px_180px_12px_12px] md:rounded-[220px_220px_12px_12px]";

export function Imagem({
  imagem,
  arco = false,
  sizes = "(min-width: 768px) 50vw, 100vw",
  preload = false,
  className = "",
}: Props) {
  const src = urlImagem(imagem.storage_path);
  const temDimensoes = imagem.largura != null && imagem.altura != null;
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
          preload={preload}
          className="block h-full w-full object-cover"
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
        preload={preload}
        className="object-cover"
      />
    </div>
  );
}
