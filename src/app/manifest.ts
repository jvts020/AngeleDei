import type { MetadataRoute } from "next";

// App instalável (PWA): nome, cores e ícones da tela inicial. O service
// worker (public/sw.js) guarda as páginas visitadas para abrir sem internet.
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "AngeleDei · Os Santos Anjos",
    short_name: "AngeleDei",
    description:
      "Histórias, catequese e orações dos Santos Anjos, para rezar também sem internet.",
    lang: "pt-BR",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    // Noite (tema escuro, o padrão): fundo da abertura do app.
    background_color: "#0b1427",
    theme_color: "#0b1427",
    categories: ["books", "education", "lifestyle"],
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/icone-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icone-512.png", sizes: "512x512", type: "image/png" },
      {
        src: "/icone-mascaravel-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
    // Atalhos ao segurar o ícone (Android).
    shortcuts: [
      { name: "Orações", url: "/oracoes" },
      {
        name: "Quaresma de São Miguel",
        short_name: "Quaresma",
        url: "/quaresma-de-sao-miguel",
      },
      { name: "Histórias", url: "/historias" },
    ],
  };
}
