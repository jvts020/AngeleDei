// Seção "Fontes" (histórias): cada linha do campo `fontes` vira um item de
// lista; URLs viram links externos com texto encurtado.

const URL_RE = /(https?:\/\/[^\s<>"]+)/g;
const MAX_TEXTO_LINK = 48;

/** Separa pontuação final que não faz parte da URL ("…/pagina)." → "…/pagina" + ")."). */
function separarPontuacao(url: string): [string, string] {
  const m = url.match(/[.,;:!?)\]}'"]+$/);
  if (!m) return [url, ""];
  // Mantém ")" se a URL tem "(" correspondente (ex.: Wikipédia).
  let sobra = m[0];
  if (sobra.startsWith(")") && url.includes("(")) sobra = sobra.slice(1);
  return sobra ? [url.slice(0, -sobra.length), sobra] : [url, ""];
}

/**
 * Texto curto para o link: domínio (sem "www.") + caminho; se passar do
 * limite, mantém o início e o último trecho do caminho com "…".
 */
export function encurtarUrl(href: string): string {
  try {
    const u = new URL(href);
    const dominio = u.hostname.replace(/^www\./, "");
    const caminho = decodeURIComponent(u.pathname).replace(/\/$/, "");
    const completo = dominio + caminho;
    if (completo.length <= MAX_TEXTO_LINK) return completo;
    const partes = caminho.split("/").filter(Boolean);
    const ultimo = partes.at(-1) ?? "";
    const curto = `${dominio}/…/${ultimo}`;
    return curto.length <= MAX_TEXTO_LINK
      ? curto
      : `${curto.slice(0, MAX_TEXTO_LINK - 1)}…`;
  } catch {
    return href.length > MAX_TEXTO_LINK
      ? `${href.slice(0, MAX_TEXTO_LINK - 1)}…`
      : href;
  }
}

function Linha({ texto }: { texto: string }) {
  return texto.split(URL_RE).map((parte, i) => {
    if (!/^https?:\/\//.test(parte)) return parte;
    const [href, sobra] = separarPontuacao(parte);
    return (
      <span key={i}>
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          title={href}
          className="break-words text-destaque underline decoration-destaque/40 underline-offset-2 hover:decoration-destaque"
        >
          {encurtarUrl(href)}
          <span className="sr-only"> (abre em nova aba)</span>
        </a>
        {sobra}
      </span>
    );
  });
}

export function Fontes({ texto }: { texto: string }) {
  const linhas = texto
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (linhas.length === 0) return null;

  return (
    <section
      aria-labelledby="fontes"
      className="mt-12 border-t border-borda pt-6 font-sans text-sm leading-relaxed text-texto-suave"
    >
      <h2 id="fontes" className="mb-3 font-semibold text-texto">
        Fontes
      </h2>
      <ul className="flex list-disc flex-col gap-2.5 pl-5 marker:text-borda">
        {linhas.map((linha, i) => (
          <li key={i} className="pl-1">
            <Linha texto={linha} />
          </li>
        ))}
      </ul>
    </section>
  );
}
