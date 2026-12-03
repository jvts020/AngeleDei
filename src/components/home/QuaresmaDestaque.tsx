import { BotaoLembrete } from "@/components/quaresma/BotaoLembrete";
import { CaminhadaQuaresma } from "@/components/quaresma/CaminhadaQuaresma";
import { Container } from "@/components/ui/Container";
import { atraso, REVELAR } from "@/lib/revelar";
import { urlAbsoluta } from "@/lib/site";
import { ESPACO_SECAO, Eyebrow, LinkSeta, TituloSecao } from "./Secao";

// Destaque da Quaresma de São Miguel na home (no lugar da faixa dos coros):
// lembrete para o calendário, a história em poucas linhas e a caminhada
// dos 46 dias da pessoa.
export function QuaresmaDestaque() {
  return (
    <section
      aria-labelledby="quaresma-titulo"
      className={`border-y border-borda bg-superficie-alt ${ESPACO_SECAO}`}
    >
      <Container className="grid items-center gap-10 md:grid-cols-[1.1fr_1fr] md:gap-16">
        <div {...REVELAR} className="relative z-10">
          <Eyebrow>15 de agosto a 29 de setembro</Eyebrow>
          <TituloSecao id="quaresma-titulo">Quaresma de São Miguel</TituloSecao>
          <p className="mt-4 max-w-[560px] text-base leading-relaxed text-texto-suave md:text-[17px]">
            Quarenta e seis dias de oração com São Miguel Arcanjo, da Assunção
            de Nossa Senhora à festa dos Arcanjos. Foi numa quaresma assim, no
            monte Alverne, que São Francisco de Assis recebeu os estigmas.
          </p>
          <p className="mt-3 max-w-[560px] text-base leading-relaxed text-texto-suave md:text-[17px]">
            Todos os dias, uma vela acesa, uma penitência oferecida e sete
            orações, em português ou em latim. Receba um lembrete três dias
            antes de começar.
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-6">
            <BotaoLembrete
              url={urlAbsoluta("/quaresma-de-sao-miguel")}
              alinhar="esquerda"
            />
            <LinkSeta href="/quaresma-de-sao-miguel" className="self-center">
              Conhecer a devoção
            </LinkSeta>
          </div>
        </div>

        <div
          {...REVELAR}
          style={atraso(1)}
          className="rounded-xl border border-borda bg-superficie p-6 md:p-8"
        >
          <h3 className="font-serif text-[26px] font-semibold leading-tight text-titulo">
            Sua caminhada
          </h3>
          <p className="mt-1 text-sm text-texto-suave">
            Cada dia em que você reza fica marcado em dourado.
          </p>
          <div className="mt-6">
            <CaminhadaQuaresma />
          </div>
        </div>
      </Container>
    </section>
  );
}
