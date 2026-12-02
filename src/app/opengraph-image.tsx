import { cacheLife } from "next/cache";
import { ImageResponse } from "next/og";

// Imagem padrão de compartilhamento (WhatsApp, redes): fundo noite, asas
// douradas, "AngeleDei" em Cormorant e a frase do site. Páginas com imagem
// própria (histórias, lições, coros) usam a delas no generateMetadata.

export const alt = "AngeleDei · Os Santos Anjos na fé católica";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const TITULO = "AngeleDei";
const FRASE = "Os Santos Anjos na fé católica";

/** Cormorant Garamond (TTF) só com as letras usadas; null se a rede falhar. */
async function cormorant(peso: number, texto: string) {
  "use cache";
  cacheLife("max");
  try {
    const css = await (
      await fetch(
        `https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@${peso}&text=${encodeURIComponent(texto)}`,
      )
    ).text();
    const url = css.match(
      /src: url\((.+?)\) format\('(?:truetype|opentype)'\)/,
    )?.[1];
    return url ? await (await fetch(url)).arrayBuffer() : null;
  } catch {
    return null;
  }
}

export default async function OpengraphImage() {
  const [titulo, frase] = await Promise.all([
    cormorant(600, TITULO),
    cormorant(500, FRASE),
  ]);
  const fonts = [
    ...(titulo
      ? [{ name: "Cormorant", data: titulo, weight: 600 as const }]
      : []),
    ...(frase
      ? [{ name: "Cormorant", data: frase, weight: 500 as const }]
      : []),
  ];

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        background:
          "radial-gradient(circle at 50% 38%, #1a2a4f 0%, #0f1a33 55%, #0b1427 100%)",
        fontFamily: fonts.length ? "Cormorant" : "serif",
      }}
    >
      <svg
        width="150"
        height="150"
        viewBox="0 0 34 34"
        fill="none"
        stroke="#c9a24a"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M17 4v26M10 11h14" />
        <path d="M17 11c-6-6-13-5-15 1 5-1 9 1 15 6M17 11c6-6 13-5 15 1-5-1-9 1-15 6" />
      </svg>
      <div
        style={{
          marginTop: 28,
          fontSize: 112,
          fontWeight: 600,
          color: "#f7f3ea",
          letterSpacing: 2,
        }}
      >
        {TITULO}
      </div>
      <div
        style={{
          marginTop: 8,
          display: "flex",
          alignItems: "center",
          gap: 24,
          fontSize: 40,
          fontWeight: 500,
          color: "#d9bb6e",
        }}
      >
        <div style={{ width: 72, height: 1, background: "#c9a24a" }} />
        {FRASE}
        <div style={{ width: 72, height: 1, background: "#c9a24a" }} />
      </div>
    </div>,
    { ...size, fonts },
  );
}
