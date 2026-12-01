"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/**
 * Links antigos /oracoes#slug (antes de cada oração ter página própria):
 * se o hash for o slug de uma oração, troca para /oracoes/slug.
 */
export function RedirecionarHash({ slugs }: { slugs: string[] }) {
  const router = useRouter();

  useEffect(() => {
    const slug = decodeURIComponent(window.location.hash.slice(1));
    if (slug && slugs.includes(slug)) router.replace(`/oracoes/${slug}`);
  }, [router, slugs]);

  return null;
}
