import { useCallback, useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ALPHABET, letterPhrase, pickExample, type LetterEntry, type LetterExample } from '../data/alphabet'
import { pickDistractors, pickNextEntry } from '../data/quiz'
import { useSpeech } from '../audio/useSpeech'
import { useProgress } from '../store/progress'
import { type MascotMood } from './Mascot'
import { LevelHeader } from './LevelHeader'
import { EmojiPicture } from './EmojiPicture'

function keyOfLetter(entry: LetterEntry): string {
  return entry.char
}

function initialLetter(): LetterEntry {
  return pickNextEntry(ALPHABET, useProgress.getState().learnedLetters, keyOfLetter)
}

function shuffle<T>(items: T[]): T[] {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

function buildOptions(entry: LetterEntry, example: LetterExample): string[] {
  // Jeśli litera nie jest pierwsza w słowie-przykładzie (np. "y" w "ryba"),
  // obrazek sam w sobie podpowiada pierwszą literę słowa — trzeba ją
  // wykluczyć z dystraktorów, żeby obrazek nie naprowadzał na złą odpowiedź.
  const extraExcluded = example.highlightIndex !== 0 ? [example.word[0]] : []
  return shuffle([entry.char, ...pickDistractors(entry.char, 3, Math.random, extraExcluded)])
}

/** Poziom 1: usłysz nazwę litery ("b jak balon"), wybierz ją z czterech. */
export function Level1Letters({ onBack }: { onBack: () => void }) {
  const { speak } = useSpeech()
  const markLetter = useProgress((s) => s.markLetter)
  const [current, setCurrent] = useState<LetterEntry>(initialLetter)
  // Za każdym pytaniem inny przykład tej samej litery (b jak balon / banan / biedronka…).
  const [example, setExample] = useState<LetterExample>(() => pickExample(current))
  const [options, setOptions] = useState<string[]>(() => buildOptions(current, example))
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
    const learned = useProgress.getState().learnedLetters
    const entry = pickNextEntry(ALPHABET, learned, keyOfLetter, current.char)
    const nextExample = pickExample(entry, Math.random, example.word)
    setCurrent(entry)
    setExample(nextExample)
    setOptions(buildOptions(entry, nextExample))
    setSolved(false)
    setWrongTap(null)
    setMood('idle')
  }, [current, example])

  const playQuestion = () => {
    speak(`letter-${current.char}-${example.word}`, letterPhrase(example, current.ttsName ?? current.char))
  }

  const handleAnswer = (char: string) => {
    if (solved) return
    if (char === current.char) {
      setSolved(true)
      setMood('excited')
      markLetter(current.char)
      speak(`letter-${current.char}-${example.word}`, letterPhrase(example, current.ttsName ?? current.char))
      nextTimer.current = setTimeout(nextQuestion, 1600)
    } else {
      setWrongTap(char)
      if (wrongTimer.current) clearTimeout(wrongTimer.current)
      wrongTimer.current = setTimeout(() => setWrongTap(null), 500)
    }
  }

  return (
    <div className="min-h-full flex flex-col px-4 py-6">
      <LevelHeader title="Poziom 1 · Litery" badgeColor="var(--color-sky-dark)" mood={mood} onBack={onBack} />

      <div className="m-auto w-full max-w-2xl stage-card rounded-[2rem] px-5 py-7 sm:p-8 flex flex-col items-center gap-6">
        <div className="flex flex-col items-center gap-3">
          <div className="min-w-20 h-20 px-3 rounded-3xl bg-sky/15 border-2 border-sky/40 flex items-center justify-center text-5xl shadow-inner">
            <EmojiPicture emoji={example.emoji} />
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-center text-slate-800">
            Która to litera?
          </p>
        </div>

        <button
          type="button"
          onClick={playQuestion}
          style={{ ['--toy-shadow' as string]: '#0369a1' }}
          className="toy-btn rounded-full bg-sky-dark text-white text-xl font-bold px-8 py-3.5 cursor-pointer"
        >
          🔊 Posłuchaj
        </button>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 w-full max-w-xl">
          <AnimatePresence>
            {options.map((char) => {
              const isCorrect = solved && char === current.char
              const isWrong = wrongTap === char
              return (
                <motion.button
                  key={`${current.char}-${char}`}
                  type="button"
                  onClick={() => handleAnswer(char)}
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
                  {char}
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
              Super! {letterPhrase(example, current.char)} {example.emoji}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
