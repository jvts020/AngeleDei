import { Container } from "@/components/ui/Container";

// Esqueleto de /coros: abertura, mapa (três faixas) e a primeira seção.
const BLOCO = "esqueleto rounded-full";

export default function CarregandoCoros() {
  return (
    <div
      className="pb-16 pt-12 md:pb-24 md:pt-20"
      role="status"
      aria-live="polite"
    >
      <span className="sr-only">Carregando os nove coros…</span>
      <Container>
        <div aria-hidden="true">
          <div className="flex max-w-[760px] flex-col gap-4">
            <div className={`${BLOCO} h-3.5 w-32`} />
            <div className={`${BLOCO} h-11 w-3/4 md:h-14`} />
            <div className={`${BLOCO} h-5 w-full`} />
            <div className={`${BLOCO} h-5 w-5/6`} />
          </div>
          <div className="mt-12 flex flex-col gap-3 md:mt-16 md:gap-4">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="esqueleto h-[148px] rounded-2xl md:h-[212px]"
              />
            ))}
          </div>
          <div className="mt-20 grid items-center gap-8 md:mt-28 md:grid-cols-2 md:gap-14">
            <div className="esqueleto mx-auto aspect-[4/5] w-full max-w-[420px] rounded-[180px_180px_12px_12px] md:rounded-[220px_220px_12px_12px]" />
            <div className="flex flex-col gap-4">
              <div className={`${BLOCO} h-3.5 w-40`} />
              <div className={`${BLOCO} h-12 w-1/2`} />
              {[100, 92, 96, 70].map((w, i) => (
                <div
                  key={i}
                  className={`${BLOCO} h-5`}
                  style={{ width: `${w}%` }}
                />
              ))}
            </div>
          </div>
        </div>
      </Container>
    </div>
  );
}
