import type { NextConfig } from "next";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
if (!supabaseUrl) {
  throw new Error("NEXT_PUBLIC_SUPABASE_URL não definida (veja .env.local).");
}

const nextConfig: NextConfig = {
  cacheComponents: true,
  images: {
    // Só imagens públicas do bucket "imagens" do Supabase Storage.
    remotePatterns: [
      new URL(
        "/storage/v1/object/public/imagens/**",
        new URL(supabaseUrl).origin,
      ),
    ],
  },
  partialPrefetching: true,
  // TEMPORÁRIO: as lições já linkam /oracoes/<slug> (migration
  // 20261201180000), mas a página de cada oração ainda não existe.
  // Remover quando src/app/(site)/oracoes/[slug] for criada.
  async redirects() {
    return [
      {
        source: "/oracoes/:slug",
        destination: "/oracoes#:slug",
        permanent: false,
      },
    ];
  },
  // Tailwind v4 roda via PostCSS (postcss.config.mjs), não por loader do Turbopack.
};

export default nextConfig;
