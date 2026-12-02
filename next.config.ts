import type { NextConfig } from "next";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
if (!supabaseUrl) {
  throw new Error("NEXT_PUBLIC_SUPABASE_URL não definida (veja .env.local).");
}

const nextConfig: NextConfig = {
  cacheComponents: true,
  images: {
    // AVIF primeiro (bem menor que WebP); WebP para navegadores sem AVIF.
    formats: ["image/avif", "image/webp"],
    // 75 é o padrão; 70 só no hero da home (LCP).
    qualities: [70, 75],
    // Padrão + 448: cartões de 220px em telas 2x pegavam 640px (384 era pouco).
    imageSizes: [32, 48, 64, 96, 128, 256, 384, 448],
    // Só imagens públicas do bucket "imagens" do Supabase Storage.
    remotePatterns: [
      new URL(
        "/storage/v1/object/public/imagens/**",
        new URL(supabaseUrl).origin,
      ),
    ],
  },
  partialPrefetching: true,
  // Tailwind v4 roda via PostCSS (postcss.config.mjs), não por loader do Turbopack.
};

export default nextConfig;
