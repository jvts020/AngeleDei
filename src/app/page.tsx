import { cacheLife } from "next/cache";
import { createClient } from "@/lib/supabase/public";

// TEMPORÁRIO: página de validação da conexão com o Supabase.
async function getCoros() {
  "use cache";
  cacheLife("hours");

  const supabase = createClient();
  const { data, error } = await supabase
    .from("coros")
    .select("id, hierarquia, nome")
    .order("id");

  return { coros: data ?? [], erro: error?.message ?? null };
}

const HIERARQUIAS: Record<number, string> = {
  1: "Primeira hierarquia",
  2: "Segunda hierarquia",
  3: "Terceira hierarquia",
};

export default async function Home() {
  const { coros, erro } = await getCoros();

  if (erro) {
    return (
      <main className="p-8">
        <p>Erro ao consultar coros: {erro}</p>
      </main>
    );
  }

  const grupos = new Map<number, string[]>();
  for (const coro of coros) {
    const lista = grupos.get(coro.hierarquia) ?? [];
    lista.push(coro.nome);
    grupos.set(coro.hierarquia, lista);
  }

  return (
    <main className="mx-auto max-w-2xl p-8">
      <h1 className="mb-6 text-3xl font-semibold">Os nove coros</h1>
      {[...grupos.entries()].map(([hierarquia, nomes]) => (
        <section key={hierarquia} className="mb-6">
          <h2 className="mb-2 text-xl font-medium">
            {HIERARQUIAS[hierarquia] ?? `Hierarquia ${hierarquia}`}
          </h2>
          <ul className="list-disc pl-6">
            {nomes.map((nome) => (
              <li key={nome}>{nome}</li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  );
}
