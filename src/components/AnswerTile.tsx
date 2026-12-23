import type { ReactNode } from 'react'
import { motion } from 'framer-motion'

export type TileState = 'idle' | 'right' | 'wrong' | 'tried' | 'hint'

const RIGHT = ['var(--color-leaf-dark)', '#15803d']
const WRONG = ['var(--color-berry-dark)', '#be123c']

/** Stan kafelka `answer` w pytaniu z jedną dobrą odpowiedzią `correct`. */
// oxlint-disable-next-line react/only-export-components
export function tileState(
  quiz: { phase: string; shaking: string | null; misses: string[]; hint: boolean },
  answer: string,
  correct: string
): TileState {
  if (answer === correct) return quiz.phase === 'solved' ? 'right' : quiz.hint ? 'hint' : 'idle'
  if (quiz.shaking === answer) return 'wrong'
  return quiz.misses.includes(answer) ? 'tried' : 'idle'
}

/**
 * Duży kafelek odpowiedzi. Błędny trzęsie się i gaśnie (nie da się go tapnąć
 * drugi raz), a po dwóch pomyłkach poprawny pulsuje jako podpowiedź.
 */
export function AnswerTile({
  state,
  color,
  shadow,
  onClick,
  label,
  className = '',
  children,
}: {
  state: TileState
  color: string
  shadow: string
  onClick: () => void
  label?: string
  className?: string
  children: ReactNode
}) {
  const [background, edge] = state === 'right' ? RIGHT : state === 'wrong' ? WRONG : [color, shadow]
  const animate =
    state === 'wrong'
      ? { opacity: 1, scale: 1, x: [0, -7, 7, -6, 0] }
      : state === 'hint'
        ? { opacity: 1, scale: [1, 1.09, 1], x: 0 }
        : { opacity: state === 'tried' ? 0.3 : 1, scale: 1, x: 0 }
  return (
    <motion.button
      type="button"
      onClick={onClick}
      // Także podczas trzęsienia: szybkie podwójne tapnięcie to jedna pomyłka, nie dwie.
      disabled={state === 'tried' || state === 'wrong'}
      aria-label={label}
      data-state={state}
      whileTap={{ scale: 0.94 }}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={animate}
      transition={state === 'hint' ? { duration: 0.9, repeat: Infinity } : { duration: 0.3 }}
      className={`tile toy-btn rounded-3xl font-bold text-white cursor-pointer disabled:cursor-default ${
        state === 'hint' ? 'ring-4 ring-sun ring-offset-4' : ''
      } ${className}`}
      style={{ backgroundColor: background, ['--toy-shadow' as string]: edge }}
    >
      {children}
    </motion.button>
  )
}
