import { Container } from "@/components/ui/Container";

// Esqueleto da página de uma oração: aparece ao navegar (o <Suspense> do
// loading.tsx envolve a leitura de params). As orações publicadas são
// pré-geradas, então isto só aparece na navegação e em orações novas.
const BLOCO = "carregando-brilho rounded-full";

export default function CarregandoOracao() {
  return (
    <div
      className="pb-16 pt-10 md:pb-24 md:pt-14"
      role="status"
      aria-live="polite"
    >
      <span className="sr-only">Carregando oração…</span>
      <Container>
        <div aria-hidden="true">
          <div className={`${BLOCO} mb-10 h-4 w-56 md:mb-14`} />
          <div className="mx-auto flex max-w-[640px] flex-col items-center gap-4">
            <div className={`${BLOCO} h-3.5 w-40`} />
            <div className={`${BLOCO} h-12 w-3/4 md:h-16`} />
            <div className="mt-8 flex w-full flex-col items-center gap-4">
              {[92, 100, 84, 96, 70].map((w, i) => (
                <div
                  key={i}
                  className={`${BLOCO} h-6`}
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
