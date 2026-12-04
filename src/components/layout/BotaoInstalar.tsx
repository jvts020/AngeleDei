"use client";

import { useEffect, useId, useState, useSyncExternalStore } from "react";

// Evento do Chrome/Edge/Android que permite abrir o pedido de instalação.
type PedidoInstalacao = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

const nada = () => () => {};

/** iPhone/iPad no Safari (lá não existe pedido de instalação automático). */
function ehIos() {
  const ua = navigator.userAgent;
  const ios =
    /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  return ios && !/CriOS|FxiOS|EdgiOS/.test(ua);
}

function jaInstalado() {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

/**
 * "Instalar o app" no rodapé. Some quando o site já está aberto como app
 * ou quando o navegador não permite instalar.
 */
export function BotaoInstalar() {
  const ios = useSyncExternalStore(nada, ehIos, () => false);
  const instalado = useSyncExternalStore(nada, jaInstalado, () => true);
  const [pedido, setPedido] = useState<PedidoInstalacao | null>(null);
  const [aberto, setAberto] = useState(false);
  const [aceito, setAceito] = useState(false);
  const id = useId();

  useEffect(() => {
    const aoPedir = (e: Event) => {
      // Guarda o pedido para abrir só quando a pessoa tocar no botão.
      e.preventDefault();
      setPedido(e as PedidoInstalacao);
    };
    const aoInstalar = () => {
      setPedido(null);
      setAceito(true);
    };
    window.addEventListener("beforeinstallprompt", aoPedir);
    window.addEventListener("appinstalled", aoInstalar);
    return () => {
      window.removeEventListener("beforeinstallprompt", aoPedir);
      window.removeEventListener("appinstalled", aoInstalar);
    };
  }, []);

  if (instalado || aceito || (!pedido && !ios)) return null;

  const classe =
    "inline-flex min-h-11 items-center gap-2 rounded-full border border-noite-borda px-4 text-[13px] font-semibold text-rodape-titulo transition-colors hover:border-noite-destaque hover:text-noite-destaque";
  const icone = (
    <svg
      aria-hidden="true"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="6" y="2.5" width="12" height="19" rx="2.5" />
      <path d="M12 7v7M9 11l3 3 3-3M10.5 18.5h3" />
    </svg>
  );

  if (pedido) {
    return (
      <button
        type="button"
        className={classe}
        onClick={async () => {
          try {
            await pedido.prompt();
            const { outcome } = await pedido.userChoice;
            if (outcome === "accepted") setAceito(true);
          } catch {
            // O navegador recusou abrir o pedido: some o botão.
          }
          // O pedido só pode ser usado uma vez.
          setPedido(null);
        }}
      >
        {icone}
        Instalar o app
      </button>
    );
  }

  // iPhone: instruções (Compartilhar → Adicionar à Tela de Início).
  return (
    <div className="relative">
      <button
        type="button"
        className={classe}
        aria-expanded={aberto}
        aria-controls={id}
        onClick={() => setAberto((v) => !v)}
      >
        {icone}
        Instalar o app
      </button>
      <div
        id={id}
        hidden={!aberto}
        className="absolute bottom-full left-1/2 z-20 mb-2 w-[min(18rem,calc(100vw-2.5rem))] -translate-x-1/2 rounded-xl border border-noite-borda bg-noite p-4 text-left text-[14px] leading-relaxed text-rodape-texto shadow-[0_18px_40px_-18px_rgba(0,0,0,0.6)] md:left-auto md:right-0 md:translate-x-0"
      >
        <p className="font-semibold text-rodape-titulo">
          Para instalar no iPhone:
        </p>
        <ol className="mt-2 list-decimal space-y-1 pl-5">
          <li>
            Toque em{" "}
            <strong className="text-rodape-titulo">Compartilhar</strong> (o
            quadrado com a seta para cima).
          </li>
          <li>
            Escolha{" "}
            <strong className="text-rodape-titulo">
              Adicionar à Tela de Início
            </strong>
            .
          </li>
        </ol>
      </div>
    </div>
  );
}
