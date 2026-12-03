import type { MetadataRoute } from "next";
import { mapaDasCatequeses } from "@/lib/dados/catequeses";
import { mapaDasHistorias, tagsComHistorias } from "@/lib/dados/historias";
import { oracoesPublicadas } from "@/lib/dados/oracoes";
import { perguntasPublicadas } from "@/lib/dados/perguntas";
import { urlAbsoluta } from "@/lib/site";

// Todas as páginas públicas. Ao criar uma nova, adicione-a aqui.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [historias, tags, licoes, oracoes, perguntas] = await Promise.all([
    mapaDasHistorias(),
    tagsComHistorias(),
    mapaDasCatequeses(),
    oracoesPublicadas(),
    perguntasPublicadas(),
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
    ...oracoes.map((o) => ({
      url: urlAbsoluta(`/oracoes/${o.slug}`),
      changeFrequency: "yearly" as const,
      priority: 0.6,
    })),
    {
      url: urlAbsoluta("/calendario"),
      changeFrequency: "monthly",
      priority: 0.6,
    },
    { url: urlAbsoluta("/coros"), changeFrequency: "monthly", priority: 0.7 },
    {
      url: urlAbsoluta("/quaresma-de-sao-miguel"),
      changeFrequency: "yearly",
      priority: 0.8,
    },
    {
      url: urlAbsoluta("/perguntas"),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    ...perguntas.map((p) => ({
      url: urlAbsoluta(`/perguntas/${p.slug}`),
      lastModified: new Date(p.atualizado_em),
      changeFrequency: "yearly" as const,
      priority: 0.6,
    })),
    {
      url: urlAbsoluta("/privacidade"),
      changeFrequency: "yearly",
      priority: 0.2,
    },
  ];
}
