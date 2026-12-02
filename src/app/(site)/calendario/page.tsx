import { OG_PADRAO } from "@/lib/site";
import type { Metadata } from "next";
import Link from "@/components/ui/Link";
import { GradeAno } from "@/components/calendario/GradeAno";
import { MarcadorTipo } from "@/components/calendario/MarcadorTipo";
import { Eyebrow, LinkSeta } from "@/components/home/Secao";
import { Container } from "@/components/ui/Container";
import { RevelarAoRolar } from "@/components/ui/RevelarAoRolar";
import { anoDosAnjos, type FestaCalculada } from "@/lib/dados/festas";
import { dataPorExtenso, nomeDiaDaSemana } from "@/lib/dados/tempo";
import { ROTULO_TIPO, rotuloDoLink } from "@/lib/festas-regras";
import { atraso, REVELAR } from "@/lib/revelar";

const DESCRICAO =
  "As festas dos Santos Anjos, os santos que conviveram com eles e as devoções da Igreja, mês a mês, com quanto falta para cada data.";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "O ano com os anjos: calendário",
    description: DESCRICAO,
    alternates: { canonical: "/calendario" },
    openGraph: {
      images: OG_PADRAO,
      title: "O ano com os anjos",
      description: DESCRICAO,
      type: "website",
      locale: "pt_BR",
      siteName: "AngeleDei",
      url: "/calendario",
    },
  };
}

const maiuscula = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

/** "Terça-feira, 29 de setembro" ou "15 de agosto a 28 de setembro". */
function dataDoDestaque(f: FestaCalculada): string {
  if (f.periodo)
    return `${dataPorExtenso(f.dia, f.mes)} a ${dataPorExtenso(f.dia_fim!, f.mes_fim!)}`;
  return `${maiuscula(nomeDiaDaSemana(f.proximaData))}, ${dataPorExtenso(f.dia, f.mes)}`;
}

function quantoFalta(dias: number): string {
  if (dias === 0) return "Hoje";
  if (dias === 1) return "Amanhã";
  return `Faltam ${dias.toLocaleString("pt-BR")} dias`;
}

const BOTAO_PRIMARIO =
  "inline-flex min-h-11 items-center gap-2 rounded-full bg-dourado px-6 text-[15px] font-semibold text-sobre-dourado transition duration-200 hover:brightness-105 motion-safe:hover:-translate-y-0.5 active:scale-[0.98] motion-reduce:transition-none";

function Destaque({ festa: f }: { festa: FestaCalculada }) {
  return (
    <section
      aria-labelledby="destaque-titulo"
      className="anim-entrada [--i:3] flex flex-col rounded-2xl border border-dourado/50 bg-superficie-alt p-6 md:p-10"
    >
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <p className="text-xs font-semibold uppercase tracking-[2.5px] text-destaque">
          {f.ativo ? "Em curso" : "Próxima data"}
        </p>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-borda bg-superficie px-2.5 py-0.5 text-xs font-medium text-texto">
          <MarcadorTipo tipo={f.tipo} />
          {ROTULO_TIPO[f.tipo].um}
        </span>
      </div>
      <p className="mt-4 font-serif text-[19px] font-semibold text-destaque lining-nums md:text-[22px]">
        {dataDoDestaque(f)}
      </p>
      <h2
        id="destaque-titulo"
        className="mt-1 font-serif text-[32px] font-semibold leading-[1.08] text-titulo md:text-[44px]"
      >
        {f.titulo}
      </h2>
      {f.descricao && (
        <p className="mt-4 max-w-[60ch] whitespace-pre-line text-[16px] leading-relaxed text-texto md:text-[17px]">
          {f.descricao}
        </p>
      )}

      <div className="mt-auto flex flex-col gap-5 pt-7 sm:flex-row sm:items-end sm:justify-between">
        {f.ativo && f.diaDoPeriodo && f.totalDias ? (
          <div className="w-full max-w-[340px]">
            <p className="text-sm font-semibold text-titulo tabular-nums">
              Dia {f.diaDoPeriodo} de {f.totalDias}
            </p>
            <div
              role="progressbar"
              aria-label="Andamento do período"
              aria-valuemin={1}
              aria-valuemax={f.totalDias}
              aria-valuenow={f.diaDoPeriodo}
              aria-valuetext={`Dia ${f.diaDoPeriodo} de ${f.totalDias}`}
              className="mt-2 h-2 overflow-hidden rounded-full bg-borda"
            >
              <div
                className="h-full rounded-full bg-dourado"
                style={{ width: `${(f.diaDoPeriodo / f.totalDias) * 100}%` }}
              />
            </div>
          </div>
        ) : (
          <p className="font-serif text-[24px] font-semibold text-titulo lining-nums tabular-nums md:text-[28px]">
            {quantoFalta(f.diasFaltando)}
          </p>
        )}
        {f.link && (
          <Link href={f.link} className={`${BOTAO_PRIMARIO} self-start`}>
            {rotuloDoLink(f.link)}
            <span aria-hidden="true">→</span>
          </Link>
        )}
      </div>
    </section>
  );
}

export default async function CalendarioPage() {
  const { hoje, terca, festas, meses } = await anoDosAnjos();
  const destaque = festas[0];

  return (
    <div className="pb-16 pt-12 md:pb-24 md:pt-20">
      <RevelarAoRolar />
      <Container>
        <header className="max-w-[720px]">
          <div className="anim-entrada">
            <Eyebrow>Calendário</Eyebrow>
          </div>
          <h1 className="anim-entrada [--i:1] mt-2 font-serif text-[40px] font-semibold leading-[1.06] text-titulo md:text-[56px]">
            O ano com os anjos
          </h1>
          <p className="anim-entrada [--i:2] mt-4 text-[17px] leading-relaxed text-texto-suave md:text-[19px]">
            Festas dos Santos Anjos, santos que conviveram com eles e devoções
            da Igreja: um ano inteiro para caminhar na companhia dos anjos.
          </p>
        </header>

        {festas.length === 0 ? (
          <p className="mt-12 text-texto-suave">
            Nenhuma data cadastrada ainda.
          </p>
        ) : (
          <>
            <div className="mt-10 grid gap-4 md:mt-14 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:gap-6">
              <Destaque festa={destaque} />

              <section
                aria-labelledby="terca-titulo"
                className="anim-entrada [--i:4] flex flex-col rounded-2xl border border-borda bg-superficie p-6 md:p-8"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="text-xs font-semibold uppercase tracking-[2.5px] text-destaque">
                    Toda semana
                  </p>
                  {terca && (
                    <span className="rounded-full border border-destaque px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[1px] text-destaque">
                      Hoje
                    </span>
                  )}
                </div>
                <h2
                  id="terca-titulo"
                  className="mt-3 font-serif text-[28px] font-semibold leading-tight text-titulo md:text-[32px]"
                >
                  Toda terça-feira
                </h2>
                <p className="mt-3 text-[16px] leading-relaxed text-texto">
                  A tradição da Igreja dedica a terça-feira aos Santos Anjos.
                </p>
                <div className="mt-auto pt-5">
                  <LinkSeta href="/oracoes/santo-anjo-do-senhor">
                    Rezar o Santo Anjo do Senhor
                  </LinkSeta>
                </div>
              </section>
            </div>

            <section aria-labelledby="ano-titulo" className="mt-16 md:mt-20">
              <h2
                {...REVELAR}
                id="ano-titulo"
                className="font-serif text-[32px] font-semibold text-titulo md:text-[40px]"
              >
                Mês a mês
              </h2>
              <div {...REVELAR} style={atraso(1)} className="mt-6">
                <GradeAno meses={meses} mesAtual={hoje.mes} />
              </div>
            </section>

            <div
              {...REVELAR}
              className="mt-12 flex flex-col items-center gap-3 text-center md:mt-16"
            >
              <a
                href="/calendario.ics"
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-texto-suave/50 px-5 text-[15px] font-semibold text-titulo transition-colors hover:border-destaque hover:text-destaque"
              >
                <svg
                  aria-hidden="true"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="3.5" y="5" width="17" height="15" rx="2" />
                  <path d="M3.5 10h17M8 3v4M16 3v4M12 13v5M9.5 15.5h5" />
                </svg>
                Adicionar ao meu calendário
              </a>
              <p className="text-sm text-texto-suave">
                Funciona no Google Agenda, no calendário do iPhone e no Outlook.
              </p>
            </div>
          </>
        )}
      </Container>
    </div>
  );
}
