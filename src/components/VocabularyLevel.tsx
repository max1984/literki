import { useCallback, useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { pickVocabDistractors, type VocabEntry } from '../data/languages'
import { pickNextEntry } from '../data/quiz'
import { useSpeech } from '../audio/useSpeech'
import { type MascotMood } from './Mascot'
import { LevelHeader } from './LevelHeader'
import { EmojiPicture } from './EmojiPicture'

function keyOfWord(entry: VocabEntry): string {
  return entry.word
}

function shuffle<T>(items: T[]): T[] {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

function buildOptions(words: VocabEntry[], entry: VocabEntry): VocabEntry[] {
  return shuffle([entry, ...pickVocabDistractors(words, entry.word, 3)])
}

export interface VocabularyLevelProps {
  title: string
  color: string
  shadow: string
  words: VocabEntry[]
  /** Głos syntezatora, np. 'en-GB', 'it-IT'. */
  voice: string
  /** Przedrostek klucza nagrania, np. 'en-word'. */
  audioPrefix: string
  learned: () => string[]
  markLearned: (word: string) => void
  onBack: () => void
}

/**
 * Słówka ze słuchu w dowolnym języku: dziecko SŁYSZY słowo (bez napisu, żeby
 * pisownia nie podpowiadała) i wybiera pasujący obrazek z czterech.
 */
export function VocabularyLevel({ title, color, shadow, words, voice, audioPrefix, learned, markLearned, onBack }: VocabularyLevelProps) {
  const { speak } = useSpeech()
  const [current, setCurrent] = useState<VocabEntry>(() => pickNextEntry(words, learned(), keyOfWord))
  const [options, setOptions] = useState<VocabEntry[]>(() => buildOptions(words, current))
  const [solved, setSolved] = useState(false)
  const [wrongTap, setWrongTap] = useState<string | null>(null)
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
    const entry = pickNextEntry(words, learned(), keyOfWord, current.word)
    setCurrent(entry)
    setOptions(buildOptions(words, entry))
    setSolved(false)
    setWrongTap(null)
    setMood('idle')
  }, [current, words, learned])

  const playQuestion = () => {
    speak(`${audioPrefix}-${current.word}`, current.word, voice)
  }

  const handleAnswer = (word: string) => {
    if (solved) return
    if (word === current.word) {
      setSolved(true)
      setMood('excited')
      markLearned(current.word)
      speak(`${audioPrefix}-${current.word}`, current.word, voice)
      nextTimer.current = setTimeout(nextQuestion, 1600)
    } else {
      setWrongTap(word)
      if (wrongTimer.current) clearTimeout(wrongTimer.current)
      wrongTimer.current = setTimeout(() => setWrongTap(null), 500)
    }
  }

  return (
    <div className="min-h-full flex flex-col px-4 py-6">
      <LevelHeader title={title} badgeColor={color} mood={mood} onBack={onBack} />

      <div className="m-auto w-full max-w-2xl stage-card rounded-[2rem] px-5 py-7 sm:p-8 flex flex-col items-center gap-6">
        <p className="text-2xl sm:text-3xl font-bold text-center text-slate-800">
          Posłuchaj i wybierz obrazek
        </p>

        <button
          type="button"
          onClick={playQuestion}
          style={{ backgroundColor: color, ['--toy-shadow' as string]: shadow }}
          className="toy-btn rounded-full text-white text-xl font-bold px-8 py-3.5 cursor-pointer"
        >
          🔊 Posłuchaj
        </button>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 w-full max-w-xl">
          <AnimatePresence>
            {options.map((entry) => {
              const isCorrect = solved && entry.word === current.word
              const isWrong = wrongTap === entry.word
              return (
                <motion.button
                  key={`${current.word}-${entry.word}`}
                  type="button"
                  onClick={() => handleAnswer(entry.word)}
                  whileTap={{ scale: 0.94 }}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={isWrong ? { opacity: 1, scale: 1, x: [0, -7, 7, -6, 0] } : { opacity: 1, scale: 1, x: 0 }}
                  className="tile toy-btn rounded-3xl text-5xl font-bold text-white py-6 cursor-pointer"
                  style={{
                    backgroundColor: isCorrect
                      ? 'var(--color-leaf-dark)'
                      : isWrong
                        ? 'var(--color-berry-dark)'
                        : 'var(--color-sky-dark)',
                    ['--toy-shadow' as string]: isCorrect
                      ? '#15803d'
                      : isWrong
                        ? '#be123c'
                        : '#0369a1',
                  }}
                >
                  <EmojiPicture emoji={entry.emoji} />
                </motion.button>
              )
            })}
          </AnimatePresence>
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
