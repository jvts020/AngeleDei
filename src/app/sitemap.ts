import type { MetadataRoute } from "next";
import { mapaDasHistorias, tagsComHistorias } from "@/lib/dados/historias";
import { urlAbsoluta } from "@/lib/site";

// Só rotas que existem hoje. Ao criar /catequese, /coros, /oracoes,
// /calendario e /sobre, adicione-as aqui.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [historias, tags] = await Promise.all([
    mapaDasHistorias(),
    tagsComHistorias(),
  ]);

  return [
    { url: urlAbsoluta("/"), changeFrequency: "daily", priority: 1 },
    {
      url: urlAbsoluta("/historias"),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    ...historias.map((h) => ({
      url: urlAbsoluta(`/historias/${h.slug}`),
      lastModified: new Date(h.atualizado_em),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    ...tags.map((t) => ({
      url: urlAbsoluta(`/historias/tema/${t.slug}`),
      changeFrequency: "weekly" as const,
      priority: 0.5,
    })),
  ];
}
