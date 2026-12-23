import { useState } from 'react'
import { levelInfo } from '../data/levels'
import { syllableTiles } from '../data/quiz'
import { LONG_WORDS, SYLLABLES, WORDS, type WordEntry } from '../data/words'
import { LOOKING_FOR, useQuiz } from '../quiz/useQuiz'
import { useProgress } from '../store/progress'
import { AnswerTile, type TileState } from './AnswerTile'
import { EmojiPicture } from './EmojiPicture'
import { ListenButton } from './ListenButton'
import { Praise, QuizScreen } from './QuizScreen'

const ALL_WORDS = [...WORDS, ...LONG_WORDS]
const keyOf = (entry: WordEntry) => entry.word
const learned = () => useProgress.getState().learnedWords
const syllablePart = (syllable: string) => ({ key: `syllable-${syllable}`, text: syllable })
const wholeWord = (entry: WordEntry) => [{ key: `word-${entry.word}`, text: entry.word }]

/** Poziom „Sylaby i wyrazy”: tapnij sylaby w dobrej kolejności, żeby złożyć cały wyraz. */
export function Level3Words({ onBack }: { onBack: () => void }) {
  const markWord = useProgress((s) => s.markWord)
  const quiz = useQuiz<WordEntry, string[]>({
    items: ALL_WORDS,
    keyOf,
    learned,
    mark: markWord,
    quizKey: 'words',
    window: 10,
    build: (entry) => syllableTiles(entry.syllables, SYLLABLES),
    intro: 'Ułóż wyraz z sylab.',
    prompt: wholeWord,
    afterMiss: (entry, tiles, answer) => [syllablePart(tiles[Number(answer)]), LOOKING_FOR, ...wholeWord(entry)],
    praise: wholeWord,
  })
  const { item, data: tiles } = quiz
  // Numery tapniętych kafelków, przypisane do pytania: nowe pytanie samo zaczyna od pustych.
  const [placed, setPlaced] = useState<{ id: number; tiles: number[] }>({ id: 0, tiles: [] })
  const order = placed.id === quiz.id ? placed.tiles : []
  const expected = item.syllables[order.length]
  const { color, shadow } = levelInfo(3)

  const tapTile = (index: number) => {
    if (quiz.phase !== 'question' || order.includes(index)) return
    if (tiles[index] !== expected) {
      quiz.miss(String(index))
      return
    }
    const newOrder = [...order, index]
    setPlaced({ id: quiz.id, tiles: newOrder })
    if (newOrder.length === item.syllables.length) {
      quiz.solve()
      return
    }
    quiz.progress()
    quiz.say(syllablePart(expected))
  }

  const stateOf = (index: number): TileState => {
    if (order.includes(index)) return 'tried'
    if (quiz.shaking === String(index)) return 'wrong'
    // Przy dwóch takich samych sylabach („ma”, „ma”) mruga tylko pierwsza wolna.
    const next = tiles.findIndex((t, i) => t === expected && !order.includes(i))
    return quiz.hint && index === next ? 'hint' : 'idle'
  }

  return (
    <QuizScreen level={3} quiz={quiz} onBack={onBack}>
      <div className="flex items-center gap-4">
        <div className="min-w-24 h-24 md:min-w-36 md:h-36 short:h-28 tall:min-w-40 tall:h-40 px-3 rounded-3xl bg-leaf/20 border-2 border-leaf-dark/35 flex items-center justify-center text-6xl md:text-8xl tall:text-9xl shadow-inner">
          <EmojiPicture emoji={item.emoji} />
        </div>
        <ListenButton color={color} shadow={shadow} onClick={quiz.repeat} />
      </div>
      <p className="text-2xl sm:text-3xl tall:text-4xl font-bold text-center text-slate-800">Ułóż wyraz z sylab</p>

      {/* Miejsca na układane sylaby */}
      <div className="flex items-center justify-center gap-2 sm:gap-3">
        {item.syllables.map((syllable, slot) => {
          const filled = slot < order.length
          return (
            <div
              key={slot}
              className={`min-w-16 sm:min-w-24 md:min-w-28 tall:min-w-32 px-2 sm:px-4 py-2 md:py-3 rounded-2xl border-3 text-center text-3xl sm:text-4xl md:text-5xl tall:text-6xl font-bold ${
                filled
                  ? 'bg-leaf/15 border-leaf-dark text-green-800'
                  : 'bg-slate-50 border-dashed border-slate-300 text-slate-300'
              }`}
            >
              {filled ? syllable : '•'}
            </div>
          )
        })}
      </div>

      <div className="flex gap-3 sm:gap-4 flex-wrap justify-center">
        {tiles.map((syllable, i) => (
          <AnswerTile
            key={`${quiz.id}-${i}`}
            state={stateOf(i)}
            color="var(--color-sky-dark)"
            shadow="#0369a1"
            onClick={() => tapTile(i)}
            className="text-4xl sm:text-5xl md:text-6xl short:text-5xl tall:text-7xl py-4 px-5 sm:py-5 sm:px-8 md:py-7 short:py-5 short:px-6 tall:py-6 tall:px-9"
          >
            {syllable}
          </AnswerTile>
        ))}
      </div>

      <Praise show={quiz.phase === 'solved'}>
        Super! {item.word} {item.emoji}
      </Praise>
    </QuizScreen>
  )
}
