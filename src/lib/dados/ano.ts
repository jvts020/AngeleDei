import { cacheLife } from "next/cache";
import { hojeSaoPaulo } from "./tempo";

/**
 * Ano corrente (São Paulo), para o "©" do rodapé. Com cacheComponents, ler a
 * data fora de "use cache" impediria a página de ser estática.
 */
export async function anoAtual(): Promise<number> {
  "use cache";
  cacheLife("days");
  return hojeSaoPaulo().ano;
}
