import { useCallback, useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { WORDS, pickReadingDistractors, type WordEntry } from '../data/words'
import { pickNextEntry } from '../data/quiz'
import { useSpeech } from '../audio/useSpeech'
import { useProgress } from '../store/progress'
import { type MascotMood } from './Mascot'
import { LevelHeader } from './LevelHeader'
import { EmojiPicture } from './EmojiPicture'

function keyOfWord(entry: WordEntry): string {
  return entry.word
}

function initialWord(): WordEntry {
  return pickNextEntry(WORDS, useProgress.getState().learnedReadingWords, keyOfWord)
}

function shuffle<T>(items: T[]): T[] {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

function buildOptions(entry: WordEntry): WordEntry[] {
  return shuffle([entry, ...pickReadingDistractors(entry.word, 3)])
}

/**
 * Poziom 5 „Czytam sam!”: dziecko widzi tylko NAPISANY wyraz — bez obrazka i
 * bez czytania na głos — i wybiera pasujący obrazek z czterech. Dopiero po
 * trafieniu sówka czyta wyraz. To sprawdza samodzielne czytanie, którego
 * poziom 3 nie sprawdza (tam obrazek jest widoczny od początku).
 */
export function Level5Reading({ onBack }: { onBack: () => void }) {
  const { speak } = useSpeech()
  const markReadingWord = useProgress((s) => s.markReadingWord)
  const [current, setCurrent] = useState<WordEntry>(initialWord)
  const [options, setOptions] = useState<WordEntry[]>(() => buildOptions(current))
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
    const learned = useProgress.getState().learnedReadingWords
    const entry = pickNextEntry(WORDS, learned, keyOfWord, current.word)
    setCurrent(entry)
    setOptions(buildOptions(entry))
    setSolved(false)
    setWrongTap(null)
    setMood('idle')
  }, [current])

  const handleAnswer = (word: string) => {
    if (solved) return
    if (word === current.word) {
      setSolved(true)
      setMood('excited')
      markReadingWord(current.word)
      speak(`word-${current.word}`, current.word)
      nextTimer.current = setTimeout(nextQuestion, 1800)
    } else {
      if (wrongTimer.current) clearTimeout(wrongTimer.current)
      setWrongTap(word)
      wrongTimer.current = setTimeout(() => setWrongTap(null), 500)
    }
  }

  return (
    <div className="min-h-full flex flex-col px-4 py-6">
      <LevelHeader title="Poziom 4 · Czytam sam!" badgeColor="#7e22ce" mood={mood} onBack={onBack} />

      <div className="m-auto w-full max-w-2xl stage-card rounded-[2rem] px-5 py-7 sm:p-8 flex flex-col items-center gap-6">
        <p className="text-2xl sm:text-3xl font-bold text-center text-slate-800">
          Przeczytaj i wybierz obrazek
        </p>

        <div
          className="rounded-3xl bg-white border-4 border-purple-300 px-8 py-4 text-5xl sm:text-6xl font-bold tracking-wider text-slate-800 uppercase"
          aria-label={`Wyraz do przeczytania: ${current.word}`}
        >
          {current.word}
        </div>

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
                  aria-label={`Obrazek ${entry.emoji}`}
                  style={{
                    backgroundColor: isCorrect
                      ? 'var(--color-leaf-dark)'
                      : isWrong
                        ? 'var(--color-berry-dark)'
                        : '#7e22ce',
                    ['--toy-shadow' as string]: isCorrect ? '#15803d' : isWrong ? '#be123c' : '#581c87',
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
              Super! Umiesz czytać: {current.word} {current.emoji}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
