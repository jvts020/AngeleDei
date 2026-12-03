"use client";

import { useMemo, useSyncExternalStore } from "react";
import { hojeSaoPaulo, type DataLocal } from "@/lib/dados/tempo";

// Valores que só existem no navegador (data de hoje, localStorage), lidos com
// useSyncExternalStore: no HTML estático valem null e, depois de hidratar,
// o valor real, sem setState em efeito.

const EVENTO = "angeledei:armazenamento";

/** Onde a Coroinha guarda onde parou e os dias em que foi concluída. */
export const CHAVE_PROGRESSO = "angeledei:coroinha";
export const CHAVE_DIAS = "angeledei:coroinha:dias";

function assinar(avisar: () => void) {
  window.addEventListener("storage", avisar);
  window.addEventListener(EVENTO, avisar);
  return () => {
    window.removeEventListener("storage", avisar);
    window.removeEventListener(EVENTO, avisar);
  };
}

/** Texto guardado na chave (null no servidor ou se não houver). */
export function useArmazenado(chave: string): string | null {
  return useSyncExternalStore(
    assinar,
    () => {
      try {
        return localStorage.getItem(chave);
      } catch {
        return null;
      }
    },
    () => null,
  );
}

/** Grava (ou apaga, com null) e avisa os componentes que leem a chave. */
export function gravar(chave: string, valor: unknown) {
  try {
    if (valor === null) localStorage.removeItem(chave);
    else localStorage.setItem(chave, JSON.stringify(valor));
  } catch {
    // Modo privado / armazenamento cheio: segue sem salvar.
  }
  window.dispatchEvent(new Event(EVENTO));
}

export function lerJson<T>(texto: string | null, padrao: T): T {
  if (!texto) return padrao;
  try {
    return JSON.parse(texto) as T;
  } catch {
    return padrao;
  }
}

const nada = () => () => {};
const isoDeHoje = () => {
  const { ano, mes, dia } = hojeSaoPaulo();
  return `${ano}-${String(mes).padStart(2, "0")}-${String(dia).padStart(2, "0")}`;
};

/** Hoje no fuso de São Paulo ("2026-08-20"); null no servidor. */
export function useHojeIso(): string | null {
  return useSyncExternalStore(nada, isoDeHoje, () => null);
}

/** Hoje como DataLocal; null no servidor. */
export function useHoje(): DataLocal | null {
  const iso = useHojeIso();
  return useMemo(() => {
    if (!iso) return null;
    const [ano, mes, dia] = iso.split("-").map(Number);
    return { ano, mes, dia };
  }, [iso]);
}
