import type { ReactNode } from "react";

// Container único do site: largura máxima de 1240px e o mesmo padding
// horizontal em todas as seções, no header e no rodapé, para tudo alinhar
// pela mesma borda (logo, hero, títulos das seções).
export function Container({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`mx-auto w-full max-w-[1240px] px-5 md:px-8 ${className}`}>
      {children}
    </div>
  );
}
