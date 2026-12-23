import { useState } from 'react'
import { levelInfo } from '../data/levels'
import {
  COUNTABLES, MATH_FACTS, answerOptions, countAloud, expression, numberWord, pictureGroups, question, solution, story,
  type MathFact, type MathOp,
} from '../data/math'
import { sample } from '../data/quiz'
import { MISSES_TO_HINT, useQuiz } from '../quiz/useQuiz'
import { useProgress } from '../store/progress'
import { AnswerTile, tileState } from './AnswerTile'
import { Demo } from './Demo'
import { ListenButton } from './ListenButton'
import { MathPicture } from './MathPicture'
import { Praise, QuizScreen } from './QuizScreen'

interface MathQuestion {
  options: number[]
  emoji: string
  /** Bez obrazka: działanie trafione już raz dziecko próbuje policzyć samo. */
  bare: boolean
}

const keyOf = (f: MathFact) => f.key
const part = (text: string) => ({ key: `math-${text}`, text })

const INTRO: Record<MathOp, string> = {
  liczenie: 'Policz i wybierz liczbę.',
  dodawanie: 'Dodajemy! Ile to jest razem?',
  odejmowanie: 'Odejmujemy! Ile zostanie?',
  mnozenie: 'Mnożymy! Ile to jest razem?',
  dzielenie: 'Dzielimy po równo! Ile będzie w każdej grupie?',
}

/**
 * Pokaz: przy liczeniu osobno dla każdej liczby (dziecko poznaje cyfrę), przy działaniach raz.
 */
const demoTopic = (f: MathFact) => (f.op === 'liczenie' ? f.key : f.op)

/**
 * Matematyka: liczenie i cztery działania, każde na obrazku, który pokazuje, co się dzieje
 * (dokładanie, zabieranie, równe grupy, dzielenie po równo). Po pomyłce lektor mówi, czy to
 * za dużo, czy za mało, a wynik zdradza dopiero po dwóch. Drugi raz to samo działanie przychodzi
 * bez obrazka; można go odsłonić bez straty gwiazdki.
 */
export function MathLevel({ op, onBack }: { op: MathOp; onBack: () => void }) {
  const markMath = useProgress((s) => s.markMath)
  const learned = () => useProgress.getState().learnedMath[op] ?? []
  const quiz = useQuiz<MathFact, MathQuestion>({
    items: MATH_FACTS[op],
    keyOf,
    learned,
    mark: (key) => markMath(op, key),
    quizKey: op,
    window: op === 'liczenie' ? 5 : 8,
    demo: demoTopic,
    build: (f) => ({
      options: answerOptions(f),
      emoji: sample(COUNTABLES, 1)[0],
      bare: op !== 'liczenie' && (useProgress.getState().firstHits[op] ?? []).includes(f.key),
    }),
    intro: INTRO[op],
    prompt: (f) => [part(question(f))],
    afterMiss: (f, _, answer, misses) => [
      part(`${numberWord(Number(answer))} to za ${Number(answer) > f.answer ? 'dużo' : 'mało'}.`),
      ...(misses < MISSES_TO_HINT
        ? [part(question(f))]
        : // Po dwóch pomyłkach lektor pomaga: małe liczby liczy na głos.
          [...(op === 'liczenie' && f.answer <= 10 ? [part(countAloud(f.answer))] : []), part(solution(f))]),
    ],
    praise: (f) => [part(solution(f))],
  })
  const { item, data } = quiz
  const [revealed, setRevealed] = useState(-1)
  const { color, shadow } = levelInfo(op)
  const solved = quiz.phase === 'solved'
  const tenFrame = op !== 'mnozenie' && op !== 'dzielenie'
  const groups = pictureGroups(item)
  const equation = expression(item)

  if (quiz.phase === 'demo') {
    return (
      <QuizScreen level={op} quiz={quiz} onBack={onBack}>
        <Demo key={quiz.demoKey} first={[part(story(item))]} then={[part(solution(item))]} say={quiz.say} onDone={quiz.finishDemo}>
          {(joined) => (
            <>
              <MathPicture
                // Dzielenie zaczyna się od jednej kupki, którą rozkładamy na równe grupy.
                groups={op === 'dzielenie' && !joined ? [item.a] : groups}
                emoji={data.emoji}
                tenFrame={tenFrame}
                crossed={op === 'odejmowanie' && joined ? item.b : 0}
                joined={op === 'dodawanie' && joined}
              />
              <span className="text-6xl md:text-7xl tall:text-8xl font-bold whitespace-nowrap" style={{ color }}>
                {op === 'liczenie' ? <span className={joined ? '' : 'invisible'}>{item.answer}</span> : equation}
                {op !== 'liczenie' && <span className={joined ? '' : 'invisible'}> = {item.answer}</span>}
              </span>
            </>
          )}
        </Demo>
      </QuizScreen>
    )
  }

  const showPicture = !data.bare || quiz.misses.length > 0 || revealed === quiz.id
  return (
    <QuizScreen level={op} quiz={quiz} onBack={onBack}>
      <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3">
        {op === 'liczenie' ? (
          <p className="text-3xl sm:text-4xl tall:text-5xl font-bold text-slate-800">Ile tu jest?</p>
        ) : (
          <p className="text-5xl md:text-6xl tall:text-7xl font-bold text-slate-800 whitespace-nowrap">
            {equation} ={' '}
            <span className="inline-block min-w-[1.3em] text-center" style={{ color }}>
              {solved ? item.answer : '?'}
            </span>
          </p>
        )}
        <ListenButton color={color} shadow={shadow} onClick={quiz.repeat} />
      </div>

      {showPicture ? (
        <MathPicture groups={groups} emoji={data.emoji} tenFrame={tenFrame} crossed={op === 'odejmowanie' ? item.b : 0} />
      ) : (
        <div className="math-picture">
          <button
            type="button"
            onClick={() => setRevealed(quiz.id)}
            style={{ ['--toy-shadow' as string]: '#cbd5e1' }}
            className="toy-btn rounded-full bg-white border-2 border-slate-200 text-slate-700 text-xl sm:text-2xl tall:text-3xl font-bold px-7 py-4 cursor-pointer"
          >
            {data.emoji} Pokaż obrazek
          </button>
        </div>
      )}

      <div className="grid grid-cols-4 gap-3 sm:gap-4 md:gap-5 w-full">
        {data.options.map((n) => (
          <AnswerTile
            key={`${quiz.id}-${n}`}
            state={tileState(quiz, `${n}`, `${item.answer}`)}
            color={color}
            shadow={shadow}
            onClick={() => (n === item.answer ? quiz.solve() : quiz.miss(`${n}`))}
            className="text-4xl sm:text-5xl md:text-6xl tall:text-7xl py-4 sm:py-5 short:py-4 tall:py-8"
          >
            {n}
          </AnswerTile>
        ))}
      </div>

      <Praise show={solved}>Super! {op === 'liczenie' ? item.answer : `${equation} = ${item.answer}`} 🎉</Praise>
    </QuizScreen>
  )
}
