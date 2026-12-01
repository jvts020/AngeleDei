import { Container } from "@/components/ui/Container";

// Esqueleto da lição: aparece na hora ao navegar (o <Suspense> do
// loading.tsx envolve a leitura de params). Topo escuro como na página.
const BLOCO = "carregando-brilho rounded-full";

export default function CarregandoLicao() {
  return (
    <div role="status" aria-live="polite">
      <span className="sr-only">Carregando lição…</span>
      <div aria-hidden="true">
        <div className="bg-noite py-12 md:pb-[72px] md:pt-14">
          <Container className="flex flex-col gap-4">
            <div className="h-3.5 w-52 rounded-full bg-noite-borda" />
            <div className="h-12 w-full max-w-[620px] rounded-full bg-noite-borda md:h-16" />
            <div className="h-5 w-full max-w-[560px] rounded-full bg-noite-borda" />
            <div className="mt-3 h-1.5 max-w-[420px] rounded-full bg-noite-borda" />
          </Container>
        </div>
        <Container className="flex flex-col gap-10 py-10 md:pt-14 lg:flex-row lg:gap-12">
          <div className="hidden w-[260px] shrink-0 flex-col gap-2 lg:flex">
            {Array.from({ length: 6 }, (_, i) => (
              <div key={i} className="carregando-brilho h-11 rounded-[10px]" />
            ))}
          </div>
          <div className="flex max-w-[720px] flex-1 flex-col gap-4">
            {[100, 94, 100, 86, 100, 72].map((w, i) => (
              <div
                key={i}
                className={`${BLOCO} h-5`}
                style={{ width: `${w}%` }}
              />
            ))}
          </div>
        </Container>
      </div>
    </div>
  );
}
