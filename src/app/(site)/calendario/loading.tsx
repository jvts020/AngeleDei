import { Container } from "@/components/ui/Container";

// Esqueleto de /calendario: cabeçalho, destaque + terça-feira e a grade.
const BLOCO = "esqueleto rounded-full";

export default function CarregandoCalendario() {
  return (
    <div
      className="pb-16 pt-12 md:pb-24 md:pt-20"
      role="status"
      aria-live="polite"
    >
      <span className="sr-only">Carregando o calendário…</span>
      <Container>
        <div aria-hidden="true">
          <div className="flex max-w-[720px] flex-col gap-4">
            <div className={`${BLOCO} h-3.5 w-28`} />
            <div className={`${BLOCO} h-11 w-2/3 md:h-14`} />
            <div className={`${BLOCO} h-5 w-full`} />
          </div>
          <div className="mt-10 grid gap-4 md:mt-14 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:gap-6">
            <div className="esqueleto h-[300px] rounded-2xl md:h-[320px]" />
            <div className="esqueleto h-[220px] rounded-2xl lg:h-auto" />
          </div>
          <div className={`${BLOCO} mt-16 h-9 w-48 md:mt-20`} />
          <div className="mt-6 flex gap-2">
            {[72, 88, 84, 104].map((w, i) => (
              <div key={i} className={`${BLOCO} h-11`} style={{ width: w }} />
            ))}
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 md:gap-5 lg:grid-cols-3">
            {Array.from({ length: 6 }, (_, i) => (
              <div key={i} className="esqueleto h-[150px] rounded-xl" />
            ))}
          </div>
        </div>
      </Container>
    </div>
  );
}
