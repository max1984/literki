import { createContext, useContext } from 'react'
import type { Level } from '../data/levels'
import { levelCounts, nextLevel, onPath } from '../store/counts'
import { useProgress } from '../store/progress'

/** Przejście prosto do innego poziomu, bez menu. Daje je App. */
export const OpenLevel = createContext<((level: Level) => void) | null>(null)

/**
 * Dalszy ciąg drogi „Graj” po poziomie `level`, dla zielonego przycisku. Undefined, gdy
 * najlepiej zagrać w to samo jeszcze raz albo gdy to poziom spoza drogi (inne języki).
 */
export function useNextStep(level: Level): (() => void) | undefined {
  const open = useContext(OpenLevel)
  const next = useProgress((s) => (onPath(level) ? nextLevel(levelCounts(s), level) : level))
  return open && next !== level ? () => open(next) : undefined
}
