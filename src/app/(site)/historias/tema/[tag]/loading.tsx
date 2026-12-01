import { Container } from "@/components/ui/Container";

// Esqueleto da lista por tema (o <Suspense> do loading.tsx envolve a
// leitura de params). Mesmo formato de ListaHistorias.
const BLOCO = "carregando-brilho rounded-full";

export default function CarregandoTema() {
  return (
    <div className="py-12 md:py-20" role="status" aria-live="polite">
      <span className="sr-only">Carregando histórias…</span>
      <Container>
        <div aria-hidden="true">
          <div className={`${BLOCO} h-3.5 w-28`} />
          <div className={`${BLOCO} mt-4 h-12 w-full max-w-[620px] md:h-14`} />
          <div className={`${BLOCO} mt-5 h-5 w-full max-w-[560px]`} />
          <div className="mt-8 flex gap-2">
            {[80, 110, 96].map((w, i) => (
              <div key={i} className={`${BLOCO} h-11`} style={{ width: w }} />
            ))}
          </div>
          <div className="mt-14 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-[repeat(auto-fill,minmax(260px,1fr))] md:gap-x-7">
            {Array.from({ length: 4 }, (_, i) => (
              <div key={i} className="flex flex-col gap-3">
                <div className="carregando-brilho aspect-[3/4] rounded-xl" />
                <div className={`${BLOCO} h-3 w-2/3`} />
                <div className={`${BLOCO} h-6 w-full`} />
              </div>
            ))}
          </div>
        </div>
      </Container>
    </div>
  );
}
