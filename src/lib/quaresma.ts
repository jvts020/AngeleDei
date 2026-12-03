// Quaresma de São Miguel e Coroinha de São Miguel: período, dia atual e os
// passos da Coroinha guiada. Sem "use client": usado no servidor (texto
// completo da página) e no cliente (modo guiado, contador do dia).
//
// REVISAR ANTES DE DIVULGAR: os textos da Coroinha seguem a forma
// tradicional (nove saudações aos coros, cada uma com 1 Pai-Nosso e 3
// Ave-Marias; 4 Pai-Nossos; antífona, versículo e oração final). A redação
// em português circula com pequenas variações; conferir com a versão que o
// AngeleDei quer adotar.

import { diferencaDias, type DataLocal } from "@/lib/dados/tempo";

// ---------------------------------------------------------------------------
// Período: da Assunção (15/8) à festa de São Miguel (29/9).

export const INICIO = { dia: 15, mes: 8 } as const;
export const FIM = { dia: 29, mes: 9 } as const;

export type SituacaoQuaresma =
  | { fase: "durante"; dia: number; total: number; faltam: number }
  | { fase: "antes"; faltam: number; ano: number };

/** Em que ponto da Quaresma de São Miguel está a data (fuso de SP). */
export function situacaoQuaresma(hoje: DataLocal): SituacaoQuaresma {
  const inicio = { ano: hoje.ano, ...INICIO };
  const fim = { ano: hoje.ano, ...FIM };
  const total = diferencaDias(inicio, fim) + 1;
  const desdeInicio = diferencaDias(inicio, hoje);
  if (desdeInicio >= 0 && desdeInicio < total) {
    return {
      fase: "durante",
      dia: desdeInicio + 1,
      total,
      faltam: total - desdeInicio - 1,
    };
  }
  // Fora do período: a próxima começa neste ano ou no seguinte.
  const ano = desdeInicio < 0 ? hoje.ano : hoje.ano + 1;
  return {
    fase: "antes",
    ano,
    faltam: diferencaDias(hoje, { ano, ...INICIO }),
  };
}

// ---------------------------------------------------------------------------
// Lembrete: 3 dias antes do início (12/8), todo ano.

export const LEMBRETE = {
  dia: 12,
  mes: 8,
  titulo: "Quaresma de São Miguel começa em 3 dias",
  descricao:
    "Em 15 de agosto começa a Quaresma de São Miguel, que vai até a festa dos Arcanjos, em 29 de setembro. Prepare uma vela abençoada e uma imagem de São Miguel, escolha a penitência que vai oferecer e separe um horário para as orações de cada dia.",
  caminho: "/quaresma-de-sao-miguel",
  arquivo: "/lembrete-quaresma-de-sao-miguel.ics",
} as const;

/**
 * Link do Google Agenda com o lembrete já preenchido (evento anual de dia
 * inteiro). O ano inicial é fixo: com a repetição, o calendário mostra as
 * próximas datas.
 */
export function linkGoogleAgenda(url: string): string {
  const d = String(LEMBRETE.dia).padStart(2, "0");
  const m = String(LEMBRETE.mes).padStart(2, "0");
  const prox = String(LEMBRETE.dia + 1).padStart(2, "0");
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: LEMBRETE.titulo,
    dates: `2026${m}${d}/2026${m}${prox}`,
    recur: "RRULE:FREQ=YEARLY",
    details: `${LEMBRETE.descricao}\n\n${url}`,
  });
  return `https://calendar.google.com/calendar/render?${params}`;
}

// ---------------------------------------------------------------------------
// Orações de base (texto usual no Brasil).

export type Conta = "pai-nosso" | "ave-maria" | "gloria";

export const ORACAO_BASE: Record<Conta, { nome: string; texto: string }> = {
  "pai-nosso": {
    nome: "Pai-Nosso",
    texto:
      "Pai nosso que estais nos céus, santificado seja o vosso nome; venha a nós o vosso reino; seja feita a vossa vontade, assim na terra como no céu. O pão nosso de cada dia nos dai hoje; perdoai-nos as nossas ofensas, assim como nós perdoamos a quem nos tem ofendido; e não nos deixeis cair em tentação, mas livrai-nos do mal. Amém.",
  },
  "ave-maria": {
    nome: "Ave-Maria",
    texto:
      "Ave Maria, cheia de graça, o Senhor é convosco; bendita sois vós entre as mulheres, e bendito é o fruto do vosso ventre, Jesus. Santa Maria, Mãe de Deus, rogai por nós, pecadores, agora e na hora de nossa morte. Amém.",
  },
  gloria: {
    nome: "Glória",
    texto:
      "Glória ao Pai e ao Filho e ao Espírito Santo. Como era no princípio, agora e sempre. Amém.",
  },
};

// ---------------------------------------------------------------------------
// Passos da Coroinha.

export type Passo = {
  id: string;
  /** Linha acima do título (ex.: "1ª saudação"). */
  eyebrow: string;
  titulo: string;
  /** Texto do passo; linhas "V." / "R." ficam em destaque (TextoOracao). */
  texto: string;
  /** Contas rezadas depois do texto, na ordem. */
  contas: Conta[];
  /** Nome do coro (saudações), igual ao de /coros. */
  coro?: string;
};

const SAUDACOES: [string, string][] = [
  [
    "Serafins",
    "que o Senhor nos torne dignos de arder na chama de uma perfeita caridade.",
  ],
  [
    "Querubins",
    "que o Senhor nos dê a graça de abandonar os caminhos do pecado e correr pelo caminho da perfeição cristã.",
  ],
  [
    "Tronos",
    "que o Senhor derrame em nossos corações o espírito de verdadeira e sincera humildade.",
  ],
  [
    "Dominações",
    "que o Senhor nos dê a graça de dominar os nossos sentidos e corrigir as nossas paixões desordenadas.",
  ],
  [
    "Potestades",
    "que o Senhor se digne proteger as nossas almas contra as ciladas e tentações do demônio.",
  ],
  [
    "Virtudes",
    "que o Senhor não nos deixe cair em tentação, mas nos livre do mal.",
  ],
  [
    "Principados",
    "que o Senhor encha as nossas almas do espírito de verdadeira e sincera obediência.",
  ],
  [
    "Arcanjos",
    "que o Senhor nos conceda o dom da perseverança na fé e nas boas obras, para que possamos alcançar a glória do Paraíso.",
  ],
  [
    "Anjos",
    "que o Senhor nos conceda a graça de sermos por eles guardados nesta vida mortal e conduzidos à glória eterna do Céu.",
  ],
];

const ARTIGO: Record<string, string> = {
  Dominações: "das",
  Potestades: "das",
  Virtudes: "das",
};

const HONRA: [string, string][] = [
  ["miguel", "de São Miguel Arcanjo"],
  ["gabriel", "de São Gabriel Arcanjo"],
  ["rafael", "de São Rafael Arcanjo"],
  ["anjo-da-guarda", "do nosso Anjo da Guarda"],
];

export const PASSOS: Passo[] = [
  {
    id: "abertura",
    eyebrow: "Início",
    titulo: "Abertura",
    texto:
      "V. Ó Deus, vinde em nosso auxílio.\nR. Senhor, apressai-vos em socorrer-nos.",
    contas: ["gloria"],
  },
  ...SAUDACOES.map(([coro, pedido], i): Passo => ({
    id: `saudacao-${i + 1}`,
    eyebrow: `${i + 1}ª saudação`,
    titulo: coro,
    texto: `Pela intercessão de São Miguel e do coro celeste ${ARTIGO[coro] ?? "dos"} ${coro}, ${pedido} Amém.`,
    contas: ["pai-nosso", "ave-maria", "ave-maria", "ave-maria"],
    coro,
  })),
  ...HONRA.map(([id, nome]): Passo => ({
    id: `honra-${id}`,
    eyebrow: "Quatro Pai-Nossos",
    titulo: `Em honra ${nome}`,
    texto: `Um Pai-Nosso em honra ${nome}.`,
    contas: ["pai-nosso"],
  })),
  {
    id: "antifona",
    eyebrow: "Conclusão",
    titulo: "Antífona",
    texto:
      "Gloriosíssimo São Miguel, chefe e príncipe dos exércitos celestes, guardião fiel das almas, vencedor dos espíritos rebeldes, amado da casa de Deus, nosso admirável guia depois de Cristo; vós, cuja excelência e virtudes são eminentíssimas, dignai-vos livrar-nos de todos os males, a nós todos que recorremos a vós com confiança, e fazei, por vossa incomparável proteção, que adiantemos cada dia mais na fidelidade em servir a Deus.",
    contas: [],
  },
  {
    id: "versiculo",
    eyebrow: "Conclusão",
    titulo: "Versículo",
    texto:
      "V. Rogai por nós, ó bem-aventurado São Miguel, príncipe da Igreja de Cristo.\nR. Para que sejamos dignos das suas promessas.",
    contas: [],
  },
  {
    id: "oracao-final",
    eyebrow: "Conclusão",
    titulo: "Oremos",
    texto:
      "Deus todo-poderoso e eterno, que, por um prodígio de bondade e misericórdia para a salvação dos homens, escolhestes para príncipe da vossa Igreja o gloriosíssimo Arcanjo São Miguel, tornai-nos dignos, nós vo-lo pedimos, de ser preservados de todos os nossos inimigos, a fim de que, na hora da nossa morte, nenhum deles nos possa inquietar, mas que nos seja dado ser por ele introduzidos na presença da vossa poderosa e augusta Majestade. Pelos merecimentos de Jesus Cristo, Nosso Senhor. Amém.",
    contas: [],
  },
];

/** Saudações (passos com coro), na ordem: usadas no indicador dos nove coros. */
export const CORO_DOS_PASSOS = PASSOS.flatMap((p, i) =>
  p.coro ? [{ coro: p.coro, indice: i }] : [],
);
