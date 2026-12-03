import type { NextConfig } from "next";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
if (!supabaseUrl) {
  throw new Error("NEXT_PUBLIC_SUPABASE_URL não definida (veja .env.local).");
}

const supabaseOrigem = new URL(supabaseUrl).origin;
const dev = process.env.NODE_ENV !== "production";

// CSP sem nonce: com nonce toda página viraria dinâmica (perde o estático/ISR).
// Por isso scripts inline são permitidos (Next, next-themes, JSON-LD), mas só
// de origem própria; nada de iframes, plugins ou formulários para fora.
// Única origem externa: o Supabase (imagens e, no admin, API/Auth/Storage).
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: ${supabaseOrigem}`,
  "font-src 'self'",
  `connect-src 'self' ${supabaseOrigem} ${supabaseOrigem.replace(/^http/, "ws")}`,
  "frame-src 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(dev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const cabecalhosSeguranca = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), browsing-topics=()",
  },
];

// Domínio próprio: os endereços *.vercel.app de produção redirecionam (308)
// para ele. Previews de branch (outros hosts *.vercel.app) não entram.
const DOMINIO = "https://angeledei.blog.br";
const HOSTS_ANTIGOS = ["santosanjos.vercel.app", "angeledei-omega.vercel.app"];
// Arquivo de verificação do Search Console: continua respondendo no host
// antigo durante a migração (fica fora do redirect).
const VERIFICACAO_GOOGLE = "googlec968673aa2a0471e\\.html";

const nextConfig: NextConfig = {
  cacheComponents: true,
  // HSTS a Vercel já envia em todo domínio com HTTPS.
  async headers() {
    return [{ source: "/:path*", headers: cabecalhosSeguranca }];
  },
  async redirects() {
    return HOSTS_ANTIGOS.flatMap((host) => [
      // Raiz à parte: o parâmetro com regex abaixo não casa com "/".
      {
        source: "/",
        has: [{ type: "host" as const, value: host }],
        destination: `${DOMINIO}/`,
        permanent: true,
      },
      {
        source: `/:caminho((?!${VERIFICACAO_GOOGLE}$).+)`,
        has: [{ type: "host" as const, value: host }],
        destination: `${DOMINIO}/:caminho`,
        permanent: true,
      },
    ]);
  },
  images: {
    // AVIF primeiro (bem menor que WebP); WebP para navegadores sem AVIF.
    formats: ["image/avif", "image/webp"],
    // 75 é o padrão; 70 só no hero da home (LCP).
    qualities: [70, 75],
    // Padrão + 448: cartões de 220px em telas 2x pegavam 640px (384 era pouco).
    imageSizes: [32, 48, 64, 96, 128, 256, 384, 448],
    // Só imagens públicas do bucket "imagens" do Supabase Storage.
    remotePatterns: [
      new URL("/storage/v1/object/public/imagens/**", supabaseOrigem),
    ],
  },
  partialPrefetching: true,
  // Tailwind v4 roda via PostCSS (postcss.config.mjs), não por loader do Turbopack.
};

export default nextConfig;
