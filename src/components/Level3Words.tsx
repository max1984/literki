import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { WORDS, type WordEntry } from '../data/words'
import { pickNextEntry, scrambleSyllables } from '../data/quiz'
import { useSpeech } from '../audio/useSpeech'
import { useProgress } from '../store/progress'
import { type MascotMood } from './Mascot'
import { LevelHeader } from './LevelHeader'
import { EmojiPicture } from './EmojiPicture'

function keyOfWord(entry: WordEntry): string {
  return entry.word
}

function initialWord(): WordEntry {
  return pickNextEntry(WORDS, useProgress.getState().learnedWords, keyOfWord)
}

function tilesFor(word: WordEntry): string[] {
  return scrambleSyllables(word.syllables)
}

/** Poziom 3: tapnij sylaby w dobrej kolejności, żeby złożyć cały wyraz. */
export function Level3Words({ onBack }: { onBack: () => void }) {
  const { speak } = useSpeech()
  const markWord = useProgress((s) => s.markWord)
  const [current, setCurrent] = useState<WordEntry>(initialWord)
  const [tiles, setTiles] = useState<string[]>(() => tilesFor(current))
  const [order, setOrder] = useState<number[]>([])
  const [done, setDone] = useState(false)
  const [shakeTile, setShakeTile] = useState<number | null>(null)
  const [mood, setMood] = useState<MascotMood>('idle')
  const nextTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const shakeTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (nextTimer.current) clearTimeout(nextTimer.current)
      if (shakeTimer.current) clearTimeout(shakeTimer.current)
    }
  }, [])

  const nextWord = useCallback(() => {
    const learned = useProgress.getState().learnedWords
    const word = pickNextEntry(WORDS, learned, keyOfWord, current.word)
    setCurrent(word)
    setTiles(tilesFor(word))
    setOrder([])
    setDone(false)
    setMood('idle')
  }, [current])

  const tapTile = (tileIndex: number) => {
    if (done || order.includes(tileIndex)) return
    const expected = current.syllables[order.length]
    if (tiles[tileIndex] === expected) {
      const newOrder = [...order, tileIndex]
      setOrder(newOrder)
      if (newOrder.length < current.syllables.length) {
        speak(`syllable-${expected}`, expected)
      } else {
        setDone(true)
        setMood('excited')
        markWord(current.word)
        speak(`word-${current.word}`, current.word)
        nextTimer.current = setTimeout(nextWord, 1900)
      }
    } else {
      setShakeTile(tileIndex)
      if (shakeTimer.current) clearTimeout(shakeTimer.current)
      shakeTimer.current = setTimeout(() => setShakeTile(null), 400)
    }
  }

  return (
    <div className="min-h-full flex flex-col px-4 py-6">
      <LevelHeader title="Poziom 3 · Wyrazy" badgeColor="var(--color-leaf-dark)" mood={mood} onBack={onBack} />

      <div className="m-auto w-full max-w-xl stage-card rounded-[2rem] px-5 py-8 sm:p-10 flex flex-col items-center gap-7">
        <div className="flex flex-col items-center gap-3">
          <div className="min-w-20 h-20 px-3 rounded-3xl bg-leaf/20 border-2 border-leaf-dark/35 flex items-center justify-center text-5xl shadow-inner">
            <EmojiPicture emoji={current.emoji} />
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-center text-slate-800">Złóż wyraz z sylab</p>
        </div>

        {/* Miejsca na układane sylaby */}
        <div className="flex items-center justify-center gap-3 min-h-[4.2rem]">
          {current.syllables.map((_, slotIdx) => {
            const tileIdx = order[slotIdx]
            const filled = tileIdx !== undefined
            return (
              <div
                key={slotIdx}
                className={`min-w-[84px] px-4 py-2 rounded-2xl border-3 text-center text-3xl sm:text-4xl font-bold transition-all ${
                  filled
                    ? 'bg-berry/10 border-berry-dark/50 text-berry-dark shadow-sm'
                    : 'bg-slate-50 border-dashed border-slate-300 text-slate-300'
                }`}
              >
                {filled ? tiles[tileIdx] : '•'}
              </div>
            )
          })}
        </div>

        <div className="flex gap-4 flex-wrap justify-center">
          {tiles.map((syllable, i) => {
            const used = order.includes(i)
            return (
              <motion.button
                key={i}
                type="button"
                onClick={() => tapTile(i)}
                disabled={used || done}
                whileTap={{ scale: 0.94 }}
                animate={shakeTile === i ? { x: [0, -8, 8, -8, 0] } : { x: 0 }}
                className="tile toy-btn rounded-3xl text-4xl sm:text-5xl font-bold text-white py-5 px-8 cursor-pointer disabled:cursor-default"
                style={{
                  backgroundColor: used ? 'var(--color-owl)' : 'var(--color-sky-dark)',
                  ['--toy-shadow' as string]: used ? '#5c492f' : '#0369a1',
                  opacity: used ? 0.35 : 1,
                }}
              >
                {syllable}
              </motion.button>
            )
          })}
        </div>

        <AnimatePresence>
          {done && (
            <motion.div
              initial={{ opacity: 0, scale: 0.75 }}
              animate={{ opacity: 1, scale: 1 }}
              className="rounded-full bg-leaf/20 border-2 border-leaf-dark/40 px-7 py-2 text-3xl sm:text-4xl font-bold text-leaf-dark"
            >
              {current.word} {current.emoji}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
