import { ImageResponse } from "next/og";

// Ícone da tela inicial do iPhone (PNG 180×180, gerado no build):
// o emblema das asas em dourado sobre noite, sem cantos (o iOS arredonda).
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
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
        width="128"
        height="128"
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
    size,
  );
}
