import type { CSSProperties } from 'react'
import { motion } from 'framer-motion'

/** Ile kolumn w grupie: małe jak na kostce, większe w rzędach po pięć, żeby dało się policzyć. */
function columnsFor(size: number, tenFrame: boolean): number {
  if (tenFrame) return Math.min(5, Math.max(1, size))
  if (size <= 3) return Math.max(1, size)
  return size === 4 ? 2 : size <= 6 ? 3 : size <= 8 ? 4 : 5
}

/**
 * Obrazek działania: grupy rzeczy w ramkach. Rozmiar rzeczy liczy się z szerokości i wysokości,
 * więc 30 sztuk mieści się tam, gdzie dwie, a karta nie zmienia wysokości.
 */
export function MathPicture({
  groups,
  emoji,
  crossed = 0,
  tenFrame = false,
  joined = false,
}: {
  groups: number[]
  emoji: string
  /** Tyle ostatnich rzeczy jest skreślonych (odejmowanie). */
  crossed?: number
  /** Rzędy po pięć: liczenie, dodawanie i odejmowanie. */
  tenFrame?: boolean
  /** Grupy zsunięte w jedną (pokaz dodawania). */
  joined?: boolean
}) {
  const total = groups.reduce((sum, n) => sum + n, 0)
  const columns = Math.max(...groups.map((n) => columnsFor(n, tenFrame)))
  // Dwie duże grupy obok siebie, małych aż trzy.
  const perRow = Math.min(groups.length, groups.length === 4 || columns >= 4 ? 2 : 3)
  const groupRows = Math.ceil(groups.length / perRow)
  const rows = groupRows * Math.max(1, ...groups.map((n) => Math.ceil(n / columns)))
  const starts = groups.map((_, i) => groups.slice(0, i).reduce((sum, n) => sum + n, 0))

  return (
    <div className="math-picture" role="img" aria-label={`Obrazek: ${groups.map((n) => Array(n).fill(emoji).join('') || 'pusto').join(', ')}`}>
      <div
        className="grid justify-center items-center"
        style={{
          gridTemplateColumns: `repeat(${perRow}, auto)`,
          gap: joined ? 0 : 'var(--group-gap)',
          ['--cell' as string]: `min(var(--cell-max), calc((100cqw - ${perRow} * 1.5rem) / ${perRow * columns}), calc((var(--picture-height) - ${groupRows} * 1.5rem) / ${rows}))`,
        } as CSSProperties}
      >
        {groups.map((size, g) => (
          <motion.div
            key={g}
            layout
            className={`flex justify-center p-1.5 rounded-2xl border-2 ${joined ? 'border-transparent' : 'border-slate-300 bg-slate-50'}`}
          >
            <div className="grid" style={{ gridTemplateColumns: `repeat(${columnsFor(size, tenFrame)}, var(--cell))`, minHeight: 'var(--cell)' }}>
              {Array.from({ length: size }, (_, i) => {
                const out = starts[g] + i >= total - crossed
                return (
                  <span key={i} className="relative flex items-center justify-center" style={{ width: 'var(--cell)', height: 'var(--cell)', fontSize: 'calc(var(--cell) * 0.7)', lineHeight: 1 }}>
                    <span className={out ? 'opacity-35' : ''}>{emoji}</span>
                    {out && (
                      <svg viewBox="0 0 20 20" className="absolute inset-[12%]" aria-hidden="true">
                        <path d="M3 3L17 17M17 3L3 17" stroke="#be123c" strokeWidth="2.6" strokeLinecap="round" />
                      </svg>
                    )}
                  </span>
                )
              })}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
