import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ENGLISH_ALPHABET } from '../data/english'
import { useSpeech } from '../audio/useSpeech'
import { useProgress } from '../store/progress'
import { type MascotMood } from './Mascot'
import { LevelHeader } from './LevelHeader'

const TEAL = '#0f766e'
const TEAL_SHADOW = '#134e4a'

/** Zaczynamy od pierwszej litery, której dziecko jeszcze nie oglądało. */
function initialIndex(): number {
  const learned = useProgress.getState().learnedEnglishLetters
  const idx = ENGLISH_ALPHABET.findIndex((e) => !learned.includes(e.letter))
  return idx === -1 ? 0 : idx
}

/**
 * Poziom 6: alfabet angielski po kolei. Każda litera z obrazkiem i zdaniem
 * „G is for green”, czytanym po angielsku. Bez quizu: to wprowadzenie liter,
 * dziecko przechodzi dalej strzałką albo wybiera literę z paska A–Z.
 */
export function Level6EnglishABC({ onBack }: { onBack: () => void }) {
  const { speak } = useSpeech()
  const markEnglishLetter = useProgress((s) => s.markEnglishLetter)
  const learned = useProgress((s) => s.learnedEnglishLetters)
  const [index, setIndex] = useState(initialIndex)
  const [mood, setMood] = useState<MascotMood>('idle')
  const entry = ENGLISH_ALPHABET[index]
  const isLast = index === ENGLISH_ALPHABET.length - 1

  // Mowa startuje tylko po kliknięciu (przeglądarki blokują dźwięk bez gestu),
  // więc przejście do litery od razu ją czyta, a pierwsze wejście czeka na „Listen”.
  const show = (next: number) => {
    const target = ENGLISH_ALPHABET[next]
    setIndex(next)
    setMood(next === ENGLISH_ALPHABET.length - 1 ? 'excited' : 'idle')
    markEnglishLetter(target.letter)
    speak(`en-abc-${target.letter}`, target.phrase, 'en-GB')
  }

  const listen = () => {
    markEnglishLetter(entry.letter)
    speak(`en-abc-${entry.letter}`, entry.phrase, 'en-GB')
  }

  return (
    <div className="min-h-full flex flex-col px-4 py-6">
      <LevelHeader title="Poziom 6 · ABC po angielsku" badgeColor={TEAL} mood={mood} onBack={onBack} />

      <div className="m-auto w-full max-w-2xl stage-card rounded-[2rem] px-5 py-7 sm:p-8 flex flex-col items-center gap-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={entry.letter}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.2 }}
            className="flex flex-col items-center gap-3"
          >
            <div className="text-8xl sm:text-9xl font-bold leading-none" style={{ color: TEAL }} aria-hidden="true">
              {entry.letter.toUpperCase()}
              {entry.letter}
            </div>
            <div className="text-7xl" aria-hidden="true">{entry.emoji}</div>
            <p className="text-3xl sm:text-4xl font-bold text-slate-800 text-center">{entry.phrase}</p>
          </motion.div>
        </AnimatePresence>

        <div className="flex items-center gap-3 sm:gap-4">
          <button
            type="button"
            onClick={() => show(index - 1)}
            disabled={index === 0}
            aria-label="Poprzednia litera"
            style={{ ['--toy-shadow' as string]: '#cbd5e1' }}
            className="toy-btn rounded-full bg-white border-2 border-slate-200 w-14 h-14 text-2xl font-bold text-slate-700 cursor-pointer disabled:opacity-40 disabled:cursor-default"
          >
            ←
          </button>
          <button
            type="button"
            onClick={listen}
            style={{ backgroundColor: TEAL, ['--toy-shadow' as string]: TEAL_SHADOW }}
            className="toy-btn rounded-full text-white text-xl font-bold px-7 py-3.5 cursor-pointer"
          >
            🔊 Listen
          </button>
          <button
            type="button"
            onClick={() => show(isLast ? 0 : index + 1)}
            aria-label={isLast ? 'Od początku' : 'Następna litera'}
            style={{ ['--toy-shadow' as string]: '#cbd5e1' }}
            className="toy-btn rounded-full bg-white border-2 border-slate-200 w-14 h-14 text-2xl font-bold text-slate-700 cursor-pointer"
          >
            {isLast ? '↺' : '→'}
          </button>
        </div>

        <div className="flex flex-wrap justify-center gap-1.5 max-w-xl" role="group" aria-label="Alfabet">
          {ENGLISH_ALPHABET.map((e, i) => {
            const active = i === index
            const seen = learned.includes(e.letter)
            return (
              <button
                key={e.letter}
                type="button"
                onClick={() => show(i)}
                aria-pressed={active}
                aria-label={`Litera ${e.letter.toUpperCase()}`}
                className="w-9 h-9 rounded-xl text-lg font-bold cursor-pointer border-2 transition-colors"
                style={{
                  backgroundColor: active ? TEAL : seen ? '#ccfbf1' : 'white',
                  color: active ? 'white' : TEAL,
                  borderColor: active ? TEAL : seen ? '#5eead4' : '#e2e8f0',
                }}
              >
                {e.letter.toUpperCase()}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
