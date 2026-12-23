/** Gwiazdka za dobrą odpowiedź; rozmiar nadaje `className`. */
export function Star({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <path
        d="M24 4.5l5.9 12.300 13.500 1.800-9.900 9.400 2.500 13.400L24 34.900l-12 6.500 2.500-13.400-9.900-9.400 13.500-1.800Z"
        fill="#fbbf24"
        stroke="#d97706"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path d="M24 9l4 8.5 9.5 1.300-7 6.5Q20 26 13 21l6.500-3.5Z" fill="#fde68a" opacity="0.8" />
    </svg>
  )
}
