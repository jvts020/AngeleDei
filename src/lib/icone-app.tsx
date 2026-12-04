import { ImageResponse } from "next/og";

// Ícones do app instalável (PNG gerados no build): o emblema das asas em
// dourado sobre noite, como o apple-icon. O "maskable" tem o emblema menor,
// dentro da zona segura (80% central), porque o Android recorta o ícone em
// círculo ou outras formas.

export function iconeApp(tamanho: number, mascaravel = false) {
  const emblema = Math.round(tamanho * (mascaravel ? 0.5 : 0.7));
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#0f1a33",
      }}
    >
      <svg
        width={emblema}
        height={emblema}
        viewBox="0 0 34 34"
        fill="none"
        stroke="#c9a24a"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M17 4v26M10 11h14" />
        <path d="M17 11c-6-6-13-5-15 1 5-1 9 1 15 6M17 11c6-6 13-5 15 1-5-1-9 1-15 6" />
      </svg>
    </div>,
    { width: tamanho, height: tamanho },
  );
}
