import { levelInfo } from '../data/levels'
import { shuffle } from '../data/quiz'
import { SENTENCES, sentenceOptions, type Sentence } from '../data/sentences'
import { IT_SAYS, MISSES_TO_HINT, useQuiz } from '../quiz/useQuiz'
import { useProgress } from '../store/progress'
import { AnswerTile, tileState } from './AnswerTile'
import { Praise, QuizScreen } from './QuizScreen'

const keyOf = (s: Sentence) => s.text
const learned = () => useProgress.getState().learnedSentences
const whole = (s: Sentence) => [{ key: `sentence-${s.text}`, text: s.text }]

/**
 * „Zdania”: dziecko czyta krótkie zdanie i wybiera obrazek „kto i co”. Po pomyłce
 * lektor mówi zdanie do tapniętego obrazka, a właściwe czyta dopiero po trafieniu albo po dwóch
 * pomyłkach, jak w „Czytam sam!”.
 */
export function SentencesLevel({ onBack }: { onBack: () => void }) {
  const markSentence = useProgress((s) => s.markSentence)
  const quiz = useQuiz<Sentence, Sentence[]>({
    items: SENTENCES,
    keyOf,
    learned,
    mark: markSentence,
    quizKey: 'sentences',
    window: 8,
    build: (s) => shuffle(sentenceOptions(s)),
    intro: 'Przeczytaj zdanie i wybierz obrazek.',
    prompt: () => [],
    afterMiss: (s, options, answer, misses) => [
      ...options.filter((o) => o.text === answer).flatMap(whole),
      ...(misses >= MISSES_TO_HINT ? [IT_SAYS, ...whole(s)] : []),
    ],
    praise: whole,
  })
  const { item, data: options } = quiz
  const { color, shadow } = levelInfo('zdania')

  return (
    <QuizScreen level="zdania" quiz={quiz} onBack={onBack}>
      <p className="text-xl sm:text-2xl tall:text-3xl font-bold text-center text-slate-600">Przeczytaj zdanie i wybierz obrazek</p>

      <p className="w-full rounded-3xl bg-white border-4 px-4 py-4 sm:py-6 short:py-4 text-3xl sm:text-4xl md:text-5xl short:text-4xl tall:text-6xl tall:py-6 leading-snug font-bold text-center text-slate-800" style={{ borderColor: color }}>
        {item.text}
      </p>

      <div className="grid grid-cols-2 gap-4 md:gap-5 w-full max-w-2xl tall:max-w-none">
        {options.map((s) => (
          <AnswerTile
            key={`${quiz.id}-${s.text}`}
            state={tileState(quiz, s.text, item.text)}
            color={color}
            shadow={shadow}
            label={`Obrazek ${s.emoji}`}
            onClick={() => (s === item ? quiz.solve() : quiz.miss(s.text))}
            className="text-5xl sm:text-6xl md:text-7xl short:text-6xl tall:text-8xl py-4 sm:py-5 short:py-4 tall:py-7 whitespace-nowrap"
          >
            {s.emoji}
          </AnswerTile>
        ))}
      </div>

      <Praise show={quiz.phase === 'solved'}>Super! {item.emoji}</Praise>
    </QuizScreen>
  )
}
