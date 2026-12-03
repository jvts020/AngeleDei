import { Container } from "@/components/ui/Container";

// Esqueleto da página de uma pergunta: aparece ao navegar (o <Suspense> do
// loading.tsx envolve a leitura de params).
const BLOCO = "esqueleto rounded-full";

export default function CarregandoPergunta() {
  return (
    <div
      className="pb-16 pt-10 md:pb-24 md:pt-14"
      role="status"
      aria-live="polite"
    >
      <span className="sr-only">Carregando resposta…</span>
      <Container>
        <div aria-hidden="true">
          <div className={`${BLOCO} mb-10 h-4 w-56 md:mb-14`} />
          <div className="mx-auto flex max-w-[720px] flex-col gap-4">
            <div className={`${BLOCO} h-3.5 w-48`} />
            <div className={`${BLOCO} h-11 w-5/6 md:h-14`} />
            <div className="mt-8 flex flex-col gap-4">
              {[100, 94, 100, 86, 100, 72].map((w, i) => (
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
