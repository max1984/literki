import type { CSSProperties } from 'react'

const COLORS = ['#fb7185', '#fbbf24', '#38bdf8', '#4ade80', '#a78bfa', '#fb923c']

/** Konfetti na koniec rundy: spada raz i znika (`.confetti` w index.css). */
export function Confetti() {
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
      {Array.from({ length: 36 }, (_, i) => (
        <span
          key={i}
          className={`confetti ${i % 3 === 0 ? 'rounded-full w-3 h-3' : 'rounded-sm w-2.5 h-4'}`}
          style={
            {
              left: `${(i * 37) % 100}%`,
              backgroundColor: COLORS[i % COLORS.length],
              animationDelay: `${(i * 0.13) % 1.1}s`,
              animationDuration: `${2.6 + ((i * 7) % 10) / 6}s`,
              '--drift': `${((i * 29) % 17) - 8}vw`,
              '--spin': `${360 + ((i * 83) % 540)}deg`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  )
}
