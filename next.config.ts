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
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
