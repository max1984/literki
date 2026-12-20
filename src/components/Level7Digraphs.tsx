import { useCallback, useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { DIGRAPHS, DIGRAPH_WORDS, splitAtDigraph, type Digraph, type DigraphWord } from '../data/digraphs'
import { pickNextEntry } from '../data/quiz'
import { useSpeech } from '../audio/useSpeech'
import { useProgress } from '../store/progress'
import { type MascotMood } from './Mascot'
import { LevelHeader } from './LevelHeader'

const PINK = '#be185d'
const PINK_SHADOW = '#831843'

function keyOfWord(entry: DigraphWord): string {
  return entry.word
}

function initialWord(): DigraphWord {
  return pickNextEntry(DIGRAPH_WORDS, useProgress.getState().learnedDigraphWords, keyOfWord)
}

/**
 * Poziom 7: dwuznaki. Obrazek i wyraz z luką („▢▢leb”), dziecko słucha wyrazu
 * i wybiera brakujące litery: ch, sz, cz, rz albo dz. Po trafieniu luka
 * wypełnia się wyróżnionym dwuznakiem, a lektor czyta cały wyraz.
 */
export function Level7Digraphs({ onBack }: { onBack: () => void }) {
  const { speak } = useSpeech()
  const markDigraphWord = useProgress((s) => s.markDigraphWord)
  const [current, setCurrent] = useState<DigraphWord>(initialWord)
  const [solved, setSolved] = useState(false)
  const [wrongTap, setWrongTap] = useState<Digraph | null>(null)
  const [mood, setMood] = useState<MascotMood>('idle')
  const nextTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const wrongTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (nextTimer.current) clearTimeout(nextTimer.current)
      if (wrongTimer.current) clearTimeout(wrongTimer.current)
    }
  }, [])

  const nextQuestion = useCallback(() => {
    const learned = useProgress.getState().learnedDigraphWords
    setCurrent(pickNextEntry(DIGRAPH_WORDS, learned, keyOfWord, current.word))
    setSolved(false)
    setWrongTap(null)
    setMood('idle')
  }, [current])

  const listen = () => speak(`digraph-${current.word}`, current.word)

  const handleAnswer = (d: Digraph) => {
    if (solved) return
    if (d === current.digraph) {
      setSolved(true)
      setMood('excited')
      markDigraphWord(current.word)
      speak(`digraph-${current.word}`, current.word)
      nextTimer.current = setTimeout(nextQuestion, 1800)
    } else {
      setWrongTap(d)
      setMood('idle')
      if (wrongTimer.current) clearTimeout(wrongTimer.current)
      wrongTimer.current = setTimeout(() => setWrongTap(null), 500)
    }
  }

  const { before, after } = splitAtDigraph(current)

  return (
    <div className="min-h-full flex flex-col px-4 py-6">
      <LevelHeader title="Poziom 5 · Dwuznaki" badgeColor={PINK} mood={mood} onBack={onBack} />

      <div className="m-auto w-full max-w-2xl stage-card rounded-[2rem] px-5 py-7 sm:p-8 flex flex-col items-center gap-6">
        <div className="flex flex-col items-center gap-3">
          <div className="text-7xl" aria-hidden="true">{current.emoji}</div>
          <p
            // One line always: a break at the gap split „b▢ / oskwinia” on a 320 px iPhone. Long
            // words shrink with the viewport instead, capped at the old 3.75rem.
            className="font-bold tracking-wide text-slate-800 whitespace-nowrap"
            style={{ fontSize: `min(3.75rem, ${Math.round(1150 / (current.word.length + 1)) / 10}vw)` }}
            aria-label={solved ? current.word : [before, 'luka', after].filter(Boolean).join(' ')}
          >
            {before}
            {solved ? (
              <span style={{ color: PINK }}>{current.digraph}</span>
            ) : (
              <span className="inline-block align-middle mx-0.5 w-[1.6em] h-[0.9em] rounded-lg border-4 border-dashed" style={{ borderColor: PINK }} />
            )}
            {after}
          </p>
          <p className="text-xl sm:text-2xl font-bold text-center text-slate-600">Których liter brakuje?</p>
        </div>

        <button
          type="button"
          onClick={listen}
          style={{ backgroundColor: PINK, ['--toy-shadow' as string]: PINK_SHADOW }}
          className="toy-btn rounded-full text-white text-xl font-bold px-8 py-3.5 cursor-pointer"
        >
          🔊 Posłuchaj
        </button>

        <div className="grid grid-cols-3 sm:grid-cols-5 gap-3 w-full max-w-xl">
          {DIGRAPHS.map((d) => {
            const isCorrect = solved && d === current.digraph
            const isWrong = wrongTap === d
            return (
              <motion.button
                key={d}
                type="button"
                onClick={() => handleAnswer(d)}
                whileTap={{ scale: 0.94 }}
                animate={isWrong ? { x: [0, -7, 7, -6, 0] } : { x: 0 }}
                className="tile toy-btn rounded-3xl text-4xl font-bold text-white py-5 cursor-pointer"
                style={{
                  backgroundColor: isCorrect ? 'var(--color-leaf-dark)' : isWrong ? 'var(--color-berry-dark)' : PINK,
                  ['--toy-shadow' as string]: isCorrect ? '#15803d' : isWrong ? '#be123c' : PINK_SHADOW,
                }}
              >
                {d}
              </motion.button>
            )
          })}
        </div>

        <AnimatePresence>
          {solved && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0 }}
              className="rounded-full bg-leaf/20 border-2 border-leaf-dark/40 px-6 py-2 text-2xl font-bold text-leaf-dark"
            >
              Super! {current.word} {current.emoji}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
