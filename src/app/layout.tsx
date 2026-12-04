import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Inter, Literata } from "next/font/google";
import { ThemeProvider } from "next-themes";
import { AberturaApp } from "@/components/layout/AberturaApp";
import { CorDoTema } from "@/components/layout/CorDoTema";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

// next/font combina pesos x estilos: o itálico vem nos mesmos pesos.
const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

// Fonte de leitura dos textos longos (Markdown de histórias e catequeses).
// Sem preload: não aparece acima da dobra da home, e os arquivos pré-
// carregados disputavam a rede com a imagem do hero (LCP).
// next/font combina pesos x estilos: o itálico vem também em 600.
const literata = Literata({
  variable: "--font-literata",
  subsets: ["latin"],
  weight: ["400", "600"],
  style: ["normal", "italic"],
  display: "swap",
  preload: false,
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  // Base para canonical e Open Graph (NEXT_PUBLIC_SITE_URL).
  metadataBase: new URL(SITE_URL),
  title: {
    default: "AngeleDei · Os Santos Anjos na fé católica",
    template: "%s · AngeleDei",
  },
  description:
    "Histórias dos santos com seus anjos da guarda, catequese sobre os nove coros, orações e festas litúrgicas dos Santos Anjos, em comunhão com o Magistério da Igreja.",
  openGraph: {
    siteName: "AngeleDei",
    locale: "pt_BR",
    type: "website",
  },
};

// Cor da barra do navegador: noite (tema padrão, escuro). CorDoTema troca
// para o marfim quando a pessoa escolhe o tema claro.
export const viewport: Viewport = {
  themeColor: "#0b1427",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      suppressHydrationWarning
      className={`${cormorant.variable} ${literata.variable} ${inter.variable} h-full antialiased`}
    >
      {/* suppressHydrationWarning: extensões do navegador (ex.: ColorZilla,
          cz-shortcut-listen) injetam atributos no <body> antes da hidratação.
          Vale só para os atributos do próprio <body>, não para os filhos. */}
      <body suppressHydrationWarning className="flex min-h-full flex-col">
        {/* Abertura animada: só no app instalado (ver globals.css). */}
        <AberturaApp />
        <ThemeProvider
          attribute="data-theme"
          defaultTheme="dark"
          enableSystem={false}
        >
          <CorDoTema />
          {/* Header/Footer/BottomNav ficam em (site)/layout.tsx. */}
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
