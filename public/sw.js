// Service worker do AngeleDei (app instalável).
//
// - Páginas: rede primeiro (sempre a versão nova quando há internet); sem
//   internet, a última cópia salva, ou /offline se a página nunca foi aberta.
// - /_next/static: arquivos com hash no nome, nunca mudam: cache primeiro.
// - /_next/image: imagens otimizadas: cache e atualiza em segundo plano.
// - Admin, login, autenticação e arquivos .ics passam direto (sem cache).
//
// Ao mudar a lógica deste arquivo, troque VERSAO: o cache de páginas é
// recriado. Os estáticos ficam (têm hash), para as páginas salvas antigas
// continuarem abrindo sem internet.

const VERSAO = "v1";
const PAGINAS = `angeledei-paginas-${VERSAO}`;
const ESTATICOS = "angeledei-estaticos";
const IMAGENS = "angeledei-imagens";
const MANTER = [PAGINAS, ESTATICOS, IMAGENS];

const LIMITE_PAGINAS = 80;
const LIMITE_IMAGENS = 120;
const LIMITE_ESTATICOS = 400;
const UM_DIA = 24 * 60 * 60 * 1000;

// Salvas já na instalação: o essencial para rezar sem internet.
const PRECACHE = ["/", "/offline", "/oracoes", "/quaresma-de-sao-miguel"];

const FORA = /^\/(admin|login|auth|api|_vercel)(\/|$)|\.ics$/;
const ASSET = /\/_next\/static\/[^"'\s)\\]+/g;

self.addEventListener("install", (evento) => {
  evento.waitUntil(
    (async () => {
      await Promise.allSettled(PRECACHE.map((p) => guardarPagina(p)));
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (evento) => {
  evento.waitUntil(
    (async () => {
      const nomes = await caches.keys();
      await Promise.all(
        nomes
          .filter((n) => n.startsWith("angeledei-") && !MANTER.includes(n))
          .map((n) => caches.delete(n)),
      );
      if (self.registration.navigationPreload) {
        await self.registration.navigationPreload.enable();
      }
      await self.clients.claim();
    })(),
  );
});

// A página avisa o que já carregou antes de o worker existir (1ª visita).
self.addEventListener("message", (evento) => {
  const dados = evento.data;
  if (!dados || dados.tipo !== "guardar") return;
  evento.waitUntil(
    (async () => {
      if (dados.pagina && !FORA.test(dados.pagina)) {
        // Só baixa de novo se não houver cópia ou se ela tiver mais de 1 dia.
        const salva = await (
          await caches.open(PAGINAS)
        ).match(chave(dados.pagina));
        const data = salva && Date.parse(salva.headers.get("Date") || "");
        if (!salva || !data || Date.now() - data > UM_DIA) {
          await guardarPagina(dados.pagina);
        }
      }
      const estaticos = await caches.open(ESTATICOS);
      await Promise.allSettled(
        (dados.estaticos || []).map(async (u) => {
          if (!(await estaticos.match(u))) await estaticos.add(u);
        }),
      );
    })(),
  );
});

self.addEventListener("fetch", (evento) => {
  const pedido = evento.request;
  if (pedido.method !== "GET") return;
  const url = new URL(pedido.url);
  if (url.origin !== self.location.origin) return;
  if (FORA.test(url.pathname)) return;

  if (pedido.mode === "navigate") {
    evento.respondWith(navegar(evento, url));
    return;
  }
  // Pedidos internos do Next (RSC) seguem pela rede; sem internet o Next
  // recarrega a página inteira, e aí entra o navegar() acima.
  if (pedido.headers.get("RSC") === "1" || url.searchParams.has("_rsc")) {
    return;
  }
  if (url.pathname.startsWith("/_next/static/")) {
    evento.respondWith(cachePrimeiro(pedido, ESTATICOS, LIMITE_ESTATICOS));
    return;
  }
  if (url.pathname === "/_next/image") {
    evento.respondWith(atualizarAoFundo(evento, IMAGENS, LIMITE_IMAGENS));
  }
});

/** Chave das páginas: só o caminho (?q= da busca não cria outra cópia). */
const chave = (url) => new URL(url, self.location.origin).pathname;

async function navegar(evento, url) {
  const cache = await caches.open(PAGINAS);
  try {
    const resposta =
      (await evento.preloadResponse) || (await fetch(evento.request));
    if (resposta.ok && resposta.type === "basic" && !resposta.redirected) {
      evento.waitUntil(
        (async () => {
          await cache.put(chave(url), resposta.clone());
          await aparar(cache, LIMITE_PAGINAS);
        })(),
      );
    }
    return resposta;
  } catch {
    return (
      (await cache.match(chave(url))) ||
      (await cache.match("/offline")) ||
      new Response("Sem conexão.", {
        status: 503,
        headers: { "Content-Type": "text/plain; charset=utf-8" },
      })
    );
  }
}

/** Baixa a página e os estáticos citados no HTML (JS, CSS, fontes). */
async function guardarPagina(caminho) {
  const resposta = await fetch(caminho, { credentials: "same-origin" });
  if (!resposta.ok || resposta.redirected) return;
  const html = await resposta.clone().text();
  const paginas = await caches.open(PAGINAS);
  await paginas.put(chave(caminho), resposta);
  const estaticos = await caches.open(ESTATICOS);
  const urls = [...new Set(html.match(ASSET) || [])];
  await Promise.allSettled(
    urls.map(async (u) => {
      if (!(await estaticos.match(u))) await estaticos.add(u);
    }),
  );
}

async function cachePrimeiro(pedido, nome, limite) {
  const cache = await caches.open(nome);
  const salvo = await cache.match(pedido);
  if (salvo) return salvo;
  const resposta = await fetch(pedido);
  if (resposta.ok) {
    await cache.put(pedido, resposta.clone());
    aparar(cache, limite);
  }
  return resposta;
}

async function atualizarAoFundo(evento, nome, limite) {
  const cache = await caches.open(nome);
  const salvo = await cache.match(evento.request);
  const rede = fetch(evento.request)
    .then(async (resposta) => {
      if (resposta.ok) {
        await cache.put(evento.request, resposta.clone());
        await aparar(cache, limite);
      }
      return resposta;
    })
    .catch(() => undefined);
  if (salvo) {
    evento.waitUntil(rede);
    return salvo;
  }
  return (await rede) || Response.error();
}

/** Mantém o cache no limite, apagando os mais antigos. */
async function aparar(cache, limite) {
  const chaves = await cache.keys();
  for (let i = 0; i < chaves.length - limite; i++) {
    await cache.delete(chaves[i]);
  }
}
