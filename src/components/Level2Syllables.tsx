import { useState } from 'react'
import { levelInfo } from '../data/levels'
import { sample, shuffle } from '../data/quiz'
import { SYLLABLE_PARTS, similarSounds } from '../data/words'
import { useQuiz } from '../quiz/useQuiz'
import { useProgress } from '../store/progress'
import { AnswerTile, tileState } from './AnswerTile'
import { ListenButton } from './ListenButton'
import { Praise, QuizScreen } from './QuizScreen'

type SyllablePart = (typeof SYLLABLE_PARTS)[number]
type Slot = 'consonant' | 'vowel'
type SyllableQuestion = Record<Slot, string[]>

const LETTERS: Record<Slot, string[]> = {
  consonant: [...new Set(SYLLABLE_PARTS.map((p) => p.consonant))],
  vowel: [...new Set(SYLLABLE_PARTS.map((p) => p.vowel))],
}

const keyOf = (part: SyllablePart) => part.syllable
const learned = () => useProgress.getState().learnedSyllables

/** Dobra litera i dwie, których nie da się z nią pomylić ze słuchu. */
function optionsFor(slot: Slot, correct: string): string[] {
  const similar = similarSounds(correct)
  return shuffle([correct, ...sample(LETTERS[slot].filter((l) => !similar.includes(l)), 2)])
}

const build = (part: SyllablePart): SyllableQuestion => ({
  consonant: optionsFor('consonant', part.consonant),
  vowel: optionsFor('vowel', part.vowel),
})

const syllable = (part: SyllablePart) => [{ key: `syllable-${part.syllable}`, text: part.syllable }]

/**
 * Poziom „Głoski i sylaby”: dziecko słyszy sylabę i samo wybiera, z których
 * dwóch liter ją złożyć. Tapnięte litery są ciche — syntezator wypowiedziałby
 * nazwę spółgłoski ("be"), nie głoskę.
 */
export function Level2Syllables({ onBack }: { onBack: () => void }) {
  const markSyllable = useProgress((s) => s.markSyllable)
  const quiz = useQuiz<SyllablePart, SyllableQuestion>({
    items: SYLLABLE_PARTS,
    keyOf,
    learned,
    mark: markSyllable,
    window: 10,
    build,
    intro: 'Posłuchaj i ułóż sylabę.',
    prompt: syllable,
    praise: syllable,
  })
  const { item, data } = quiz
  // Ułożone już litery, przypisane do numeru pytania: nowe pytanie samo zaczyna od pustych.
  const [placed, setPlaced] = useState<{ id: number; slots: Slot[] }>({ id: 0, slots: [] })
  const slots = placed.id === quiz.id ? placed.slots : []

  const choose = (slot: Slot, letter: string) => {
    if (quiz.phase !== 'question' || slots.includes(slot)) return
    if (letter !== item[slot]) {
      quiz.miss(`${slot}-${letter}`)
      return
    }
    setPlaced({ id: quiz.id, slots: [...slots, slot] })
    if (slots.length === 1) quiz.solve()
    else quiz.progress()
  }

  // Podpowiedź pokazuje jedną literę naraz, zaczynając od pierwszej brakującej.
  const missing: Slot | undefined = (['consonant', 'vowel'] as const).find((s) => !slots.includes(s))
  const tones: Record<Slot, [string, string]> = {
    consonant: ['var(--color-sky-dark)', '#0369a1'],
    vowel: ['#b45309', '#7c2d12'],
  }

  return (
    <QuizScreen level={2} quiz={quiz} onBack={onBack}>
      <p className="text-2xl sm:text-3xl font-bold text-center text-slate-800">Ułóż sylabę, którą słyszysz</p>

      <div className="flex items-center justify-center gap-4">
      <ListenButton color={levelInfo(2).color} shadow={levelInfo(2).shadow} onClick={quiz.repeat} />
      <div className="flex items-center gap-2" aria-label="Układana sylaba" role="group">
        {(['consonant', 'vowel'] as const).map((slot) => (
          <div
            key={slot}
            className={`w-16 h-20 md:w-24 md:h-28 rounded-3xl border-3 flex items-center justify-center text-5xl md:text-7xl font-bold ${
              slots.includes(slot)
                ? 'bg-leaf/15 border-leaf-dark text-green-800'
                : 'bg-slate-50 border-dashed border-slate-300 text-slate-300'
            }`}
          >
            {slots.includes(slot) ? item[slot] : '?'}
          </div>
        ))}
      </div>
      </div>

      {(['consonant', 'vowel'] as const).map((slot) => (
        <div key={slot} className="grid grid-cols-3 gap-4 md:gap-5 w-full max-w-lg">
          {data[slot].map((letter) => {
            const done = slots.includes(slot)
            const state = tileState({ ...quiz, hint: quiz.hint && slot === missing }, `${slot}-${letter}`, `${slot}-${item[slot]}`)
            return (
              <AnswerTile
                key={`${quiz.id}-${letter}`}
                state={done ? (letter === item[slot] ? 'right' : 'tried') : state}
                color={tones[slot][0]}
                shadow={tones[slot][1]}
                onClick={() => choose(slot, letter)}
                className="text-5xl md:text-6xl py-3 md:py-5 short:py-3.5"
              >
                {letter}
              </AnswerTile>
            )
          })}
        </div>
      ))}

      <Praise show={quiz.phase === 'solved'}>Super! {item.syllable} 🎉</Praise>
    </QuizScreen>
  )
}
