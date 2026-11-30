import type { Metadata } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import { ThemeProvider } from "next-themes";
import { BottomNav } from "@/components/layout/BottomNav";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import "./globals.css";

// next/font combina pesos x estilos: o itálico vem nos mesmos pesos.
const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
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

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      suppressHydrationWarning
      className={`${cormorant.variable} ${inter.variable} h-full antialiased`}
    >
      {/* suppressHydrationWarning: extensões do navegador (ex.: ColorZilla,
          cz-shortcut-listen) injetam atributos no <body> antes da hidratação.
          Vale só para os atributos do próprio <body>, não para os filhos. */}
      <body
        suppressHydrationWarning
        className="flex min-h-full flex-col pb-[calc(2.8125rem+env(safe-area-inset-bottom))] md:pb-0"
      >
        <ThemeProvider
          attribute="data-theme"
          defaultTheme="light"
          enableSystem={false}
        >
          <Header />
          <main id="conteudo" className="flex flex-1 flex-col bg-fundo">
            {children}
          </main>
          <Footer />
          <BottomNav />
        </ThemeProvider>
      </body>
    </html>
  );
}
