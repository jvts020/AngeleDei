import type { ReactNode } from "react";
import { AtivarTilt } from "./AtivarTilt";

// Envolve a imagem do hero com brilho, tilt 3D e reflexo. Marcação do
// servidor (não hidrata): a imagem, que é o LCP, é pintada sem esperar
// JavaScript. O tilt é ligado depois, em idle (AtivarTilt). Estilos e
// keyframes em globals.css (.hero-*).
export function HeroFigura({ children }: { children: ReactNode }) {
  return (
    <div className="hero-perspectiva relative">
      <div aria-hidden="true" className="hero-brilho" />
      <div
        id="hero-tilt"
        className="hero-tilt relative overflow-hidden rounded-[180px_180px_12px_12px] md:rounded-[220px_220px_12px_12px]"
      >
        {children}
        <span aria-hidden="true" className="hero-reflexo" />
      </div>
      <AtivarTilt alvoId="hero-tilt" />
    </div>
  );
}
