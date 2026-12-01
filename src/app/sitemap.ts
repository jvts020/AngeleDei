import type { MetadataRoute } from "next";
import { mapaDasCatequeses } from "@/lib/dados/catequeses";
import { mapaDasHistorias, tagsComHistorias } from "@/lib/dados/historias";
import { urlAbsoluta } from "@/lib/site";

// Só rotas que existem hoje. Ao criar /coros e /sobre, adicione-as aqui.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [historias, tags, licoes] = await Promise.all([
    mapaDasHistorias(),
    tagsComHistorias(),
    mapaDasCatequeses(),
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
    {
      url: urlAbsoluta("/catequese"),
      changeFrequency: "monthly",
      priority: 0.9,
    },
    ...licoes.map((l) => ({
      url: urlAbsoluta(`/catequese/${l.slug}`),
      lastModified: new Date(l.atualizado_em),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    { url: urlAbsoluta("/oracoes"), changeFrequency: "monthly", priority: 0.7 },
    {
      url: urlAbsoluta("/calendario"),
      changeFrequency: "monthly",
      priority: 0.6,
    },
  ];
}
