/** Ícone do logo (cruz com asas), em traço. Decorativo. */
export function IconeAsas({
  tamanho = 34,
  className = "",
}: {
  tamanho?: number;
  className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      width={tamanho}
      height={tamanho}
      viewBox="0 0 34 34"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      className={className}
    >
      <path d="M17 4v26M10 11h14" />
      <path d="M17 11c-6-6-13-5-15 1 5-1 9 1 15 6M17 11c6-6 13-5 15 1-5-1-9 1-15 6" />
    </svg>
  );
}
