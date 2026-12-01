import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { SYLLABLE_PARTS } from '../data/words'
import { pickNextEntry } from '../data/quiz'
import { useSpeech } from '../audio/useSpeech'
import { useProgress } from '../store/progress'
import { type MascotMood } from './Mascot'
import { LevelHeader } from './LevelHeader'

type SyllablePart = (typeof SYLLABLE_PARTS)[number]

function keyOfPart(entry: SyllablePart): string {
  return entry.syllable
}

function initialPart(): SyllablePart {
  return pickNextEntry(SYLLABLE_PARTS, useProgress.getState().learnedSyllables, keyOfPart)
}

/**
 * Poziom 2: złóż głoski w sylabę. Dziecko tapie spółgłoskę i samogłoskę
 * (same tapnięcia są ciche — syntezator wypowiedziałby nazwę spółgłoski,
 * nie głoskę), a dopiero złożona sylaba jest wypowiadana na głos.
 */
export function Level2Syllables({ onBack }: { onBack: () => void }) {
  const { speak } = useSpeech()
  const markSyllable = useProgress((s) => s.markSyllable)
  const [current, setCurrent] = useState<SyllablePart>(initialPart)
  const [selected, setSelected] = useState<[boolean, boolean]>([false, false])
  const [combined, setCombined] = useState(false)
  const [mood, setMood] = useState<MascotMood>('idle')
  const nextTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (nextTimer.current) clearTimeout(nextTimer.current)
    }
  }, [])

  const nextSyllable = useCallback(() => {
    const learned = useProgress.getState().learnedSyllables
    const part = pickNextEntry(SYLLABLE_PARTS, learned, keyOfPart, current.syllable)
    setCurrent(part)
    setSelected([false, false])
    setCombined(false)
    setMood('idle')
  }, [current])

  const selectPart = (slot: 0 | 1) => {
    if (combined) return
    setSelected((prev) => {
      const copy: [boolean, boolean] = [...prev]
      copy[slot] = true
      return copy
    })
  }

  const canCombine = selected[0] && selected[1] && !combined

  const combine = () => {
    setCombined(true)
    setMood('excited')
    markSyllable(current.syllable)
    speak(`syllable-${current.syllable}`, current.syllable)
    nextTimer.current = setTimeout(nextSyllable, 1700)
  }

  return (
    <div className="min-h-full flex flex-col px-4 py-6">
      <LevelHeader title="Poziom 2 · Sylaby" badgeColor="var(--color-sun-dark)" mood={mood} onBack={onBack} />

      <div className="m-auto w-full max-w-xl stage-card rounded-[2rem] px-5 py-8 sm:p-10 flex flex-col items-center gap-7">
        <div className="text-center">
          <p className="text-2xl sm:text-3xl font-bold text-slate-800">Złóż głoski w sylabę</p>
          <p className="text-sm text-slate-500 mt-1">Dotknij oba klocki, a potem połącz je w całość</p>
        </div>

        <div className="flex items-center justify-center gap-3 sm:gap-5 flex-wrap">
          <motion.button
            type="button"
            onClick={() => selectPart(0)}
            whileTap={{ scale: 0.94 }}
            className="tile toy-btn rounded-3xl text-5xl sm:text-6xl font-bold text-white py-7 px-9 cursor-pointer"
            style={{
              backgroundColor: selected[0] ? 'var(--color-leaf-dark)' : 'var(--color-sky-dark)',
              ['--toy-shadow' as string]: selected[0] ? '#15803d' : '#0369a1',
            }}
          >
            {current.consonant}
          </motion.button>
          <span className="text-4xl font-bold text-slate-400">+</span>
          <motion.button
            type="button"
            onClick={() => selectPart(1)}
            whileTap={{ scale: 0.94 }}
            className="tile toy-btn rounded-3xl text-5xl sm:text-6xl font-bold text-white py-7 px-9 cursor-pointer"
            style={{
              backgroundColor: selected[1] ? 'var(--color-leaf-dark)' : 'var(--color-sun-dark)',
              ['--toy-shadow' as string]: selected[1] ? '#15803d' : '#b45309',
            }}
          >
            {current.vowel}
          </motion.button>
          <span className="text-4xl font-bold text-slate-400">=</span>
          <div className="min-w-[104px] rounded-3xl border-3 border-dashed border-slate-300 bg-slate-50 px-5 py-5 text-center text-4xl font-bold text-leaf-dark">
            {combined ? current.syllable : '?'}
          </div>
        </div>

        <AnimatePresence mode="wait">
          {!combined ? (
            <motion.button
              key="combine"
              type="button"
              disabled={!canCombine}
              onClick={combine}
              initial={{ opacity: 0 }}
              animate={{ opacity: canCombine ? 1 : 0.45 }}
              style={{ ['--toy-shadow' as string]: '#be123c' }}
              className="toy-btn rounded-full bg-berry-dark text-white text-xl font-bold px-9 py-4 cursor-pointer disabled:cursor-not-allowed"
            >
              Złóż sylabę →
            </motion.button>
          ) : (
            <motion.div
              key="result"
              initial={{ opacity: 0, scale: 0.75 }}
              animate={{ opacity: 1, scale: 1 }}
              className="rounded-full bg-leaf/20 border-2 border-leaf-dark/40 px-8 py-2.5 text-4xl font-bold text-leaf-dark"
            >
              {current.syllable} 🎉
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
