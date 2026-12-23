import { useState } from 'react'
import { motion } from 'framer-motion'
import { levelInfo } from '../data/levels'
import { sample, shuffle } from '../data/quiz'
import { SYLLABLE_PARTS, similarSounds, softens } from '../data/words'
import { LOOKING_FOR, useQuiz } from '../quiz/useQuiz'
import { useProgress } from '../store/progress'
import { AnswerTile, tileState } from './AnswerTile'
import { Demo } from './Demo'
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

/** Ile nowych sylab jest naraz w grze. */
const WINDOW = 10

/** Litery sylab, które są w grze: opanowanych i najbliższych nowych. */
function lettersInPlay(slot: Slot): string[] {
  const known = learned()
  let upcoming = 0
  const parts = SYLLABLE_PARTS.filter((p) => known.includes(p.syllable) || upcoming++ < WINDOW)
  return [...new Set(parts.map((p) => p[slot]))]
}

/**
 * Dobra litera i dwie, których nie da się z nią pomylić ze słuchu; z każdą da się złożyć
 * prawdziwą sylabę. Najpierw z liter, które dziecko już spotyka.
 */
function optionsFor(slot: Slot, part: SyllablePart): string[] {
  const similar = similarSounds(part[slot])
  const fits = (l: string) =>
    !similar.includes(l) && !(slot === 'consonant' ? softens(l, part.vowel) : softens(part.consonant, l))
  const familiar = sample(lettersInPlay(slot).filter(fits), 2)
  const rest = LETTERS[slot].filter((l) => fits(l) && !familiar.includes(l))
  return shuffle([part[slot], ...familiar, ...sample(rest, 2 - familiar.length)])
}

// oxlint-disable-next-line react/only-export-components
export const buildSyllable = (part: SyllablePart): SyllableQuestion => ({
  consonant: optionsFor('consonant', part),
  vowel: optionsFor('vowel', part),
})

const spoken = (text: string) => ({ key: `syllable-${text}`, text })
const syllable = (part: SyllablePart) => [spoken(part.syllable)]

/**
 * Sama głoska. Syntezator umie powiedzieć tylko samogłoski (i bez „y”, które czyta
 * „igrek”); spółgłoskę słychać dopiero, gdy jest nagranie `sound-m`.
 */
const sound = (letter: string) => ({ key: `sound-${letter}`, text: 'aoeui'.includes(letter) ? letter : '' })

/** Sylaba, która wyszłaby z tapniętą literą: przy „ta” tapnięte „b” to „ba”. */
function builtWith(part: SyllablePart, answer: string): string {
  const [slot, letter] = answer.split('-')
  return slot === 'consonant' ? letter + part.vowel : part.consonant + letter
}

/**
 * Poziom „Głoski i sylaby”: dziecko słyszy sylabę i samo wybiera, z których
 * dwóch liter ją złożyć. Nową sylabę najpierw widzi złożoną: dwie litery zjeżdżają
 * się w jedną sylabę. Litera nie mówi swojej nazwy („be”), tylko to, co z niej
 * wychodzi: po pomyłce słychać „ba. Szukamy: ta”.
 */
export function Level2Syllables({ onBack }: { onBack: () => void }) {
  const markSyllable = useProgress((s) => s.markSyllable)
  const quiz = useQuiz<SyllablePart, SyllableQuestion>({
    items: SYLLABLE_PARTS,
    keyOf,
    learned,
    mark: markSyllable,
    quizKey: 'syllables',
    window: WINDOW,
    build: buildSyllable,
    demo: keyOf,
    intro: 'Posłuchaj i ułóż sylabę.',
    prompt: syllable,
    afterMiss: (part, _, answer) => [spoken(builtWith(part, answer)), LOOKING_FOR, ...syllable(part)],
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
    if (slots.length === 1) {
      quiz.solve()
      return
    }
    quiz.progress()
    // Z całą sylabą, bo tapnięcie mogło przerwać lektora, zanim ją powiedział.
    quiz.say([sound(letter), ...syllable(item)])
  }

  // Podpowiedź pokazuje jedną literę naraz, zaczynając od pierwszej brakującej.
  const missing: Slot | undefined = (['consonant', 'vowel'] as const).find((s) => !slots.includes(s))
  const tones: Record<Slot, [string, string]> = {
    consonant: ['var(--color-sky-dark)', '#075985'],
    vowel: ['#b45309', '#7c2d12'],
  }

  if (quiz.phase === 'demo') {
    return (
      <QuizScreen level={2} quiz={quiz} onBack={onBack}>
        <Demo
          key={quiz.demoKey}
          first={[sound(item.consonant), sound(item.vowel)]}
          then={syllable(item)}
          say={quiz.say}
          onDone={quiz.finishDemo}
        >
          {(joined) => (
            <span className="flex items-center justify-center" aria-hidden="true">
              {(['consonant', 'vowel'] as const).map((slot, i) => (
                <motion.span
                  key={slot}
                  initial={{ x: i === 0 ? -40 : 40 }}
                  animate={{ x: joined ? 0 : i === 0 ? -40 : 40 }}
                  transition={{ duration: 0.45, ease: 'easeIn' }}
                  className={`w-28 h-36 md:w-40 md:h-48 tall:w-56 tall:h-64 flex items-center text-8xl md:text-9xl tall:text-[12rem] font-bold text-white ${
                    !joined ? 'justify-center rounded-3xl' : i === 0 ? 'justify-end pr-0.5 rounded-l-3xl' : 'justify-start pl-0.5 rounded-r-3xl'
                  }`}
                  style={{ backgroundColor: joined ? 'var(--color-leaf-dark)' : tones[slot][0] }}
                >
                  {item[slot]}
                </motion.span>
              ))}
            </span>
          )}
        </Demo>
      </QuizScreen>
    )
  }

  return (
    <QuizScreen level={2} quiz={quiz} onBack={onBack}>
      <p className="text-2xl sm:text-3xl tall:text-4xl font-bold text-center text-slate-800">Ułóż sylabę, którą słyszysz</p>

      <div className="flex items-center justify-center gap-4">
      <ListenButton color={levelInfo(2).color} shadow={levelInfo(2).shadow} onClick={quiz.repeat} />
      <div className="flex items-center gap-2" aria-label="Układana sylaba" role="group">
        {(['consonant', 'vowel'] as const).map((slot) => (
          <div
            key={slot}
            className={`w-16 h-20 md:w-24 md:h-28 tall:w-32 tall:h-36 rounded-3xl border-3 flex items-center justify-center text-5xl md:text-7xl tall:text-8xl font-bold ${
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
        <div key={slot} className="grid grid-cols-3 gap-4 md:gap-5 w-full max-w-lg tall:max-w-none">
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
                className="text-5xl md:text-6xl tall:text-8xl py-3 md:py-5 short:py-3.5 tall:py-7"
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
