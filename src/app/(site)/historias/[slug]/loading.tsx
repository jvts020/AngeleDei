import { Container } from "@/components/ui/Container";

// Esqueleto da página de leitura: aparece na hora ao navegar para uma
// história (o <Suspense> do loading.tsx envolve a leitura de params).
// As histórias publicadas são pré-geradas, então isto só aparece na
// navegação e em histórias novas ainda não geradas.
const BLOCO = "carregando-brilho rounded-full";

export default function CarregandoHistoria() {
  return (
    <div className="py-10 md:pb-24 md:pt-14" role="status" aria-live="polite">
      <span className="sr-only">Carregando história…</span>
      <Container>
        <div aria-hidden="true">
          <div className={`${BLOCO} mb-8 h-4 w-64 md:mb-10`} />
          <div className="mb-14 flex flex-col gap-8 md:mb-[72px] md:flex-row md:flex-wrap md:items-center md:gap-14">
            <div className="carregando-brilho aspect-[4/5] w-full max-w-[440px] rounded-[180px_180px_12px_12px] md:flex-[1_1_340px] md:rounded-[220px_220px_12px_12px]" />
            <div className="flex flex-col gap-5 md:flex-[1_1_520px]">
              <div className={`${BLOCO} h-3.5 w-72`} />
              <div className={`${BLOCO} h-12 w-full max-w-[560px] md:h-16`} />
              <div className={`${BLOCO} h-12 w-3/4 max-w-[420px] md:h-16`} />
              <div className={`${BLOCO} h-5 w-full max-w-[600px]`} />
              <div className={`${BLOCO} h-5 w-2/3 max-w-[480px]`} />
              <div className="flex gap-2.5">
                <div className={`${BLOCO} h-9 w-28`} />
                <div className={`${BLOCO} h-9 w-36`} />
              </div>
            </div>
          </div>
          <div className="flex max-w-[720px] flex-col gap-4">
            {[100, 96, 100, 88, 100, 70].map((w, i) => (
              <div
                key={i}
                className={`${BLOCO} h-5`}
                style={{ width: `${w}%` }}
              />
            ))}
          </div>
        </div>
      </Container>
    </div>
  );
}
