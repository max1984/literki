import { LETTERS_BY_DIFFICULTY, letterPhrase, pickExample, type LetterEntry, type LetterExample } from '../data/alphabet'
import { levelInfo } from '../data/levels'
import { pickDistractors, shuffle } from '../data/quiz'
import { LOOKING_FOR, useQuiz } from '../quiz/useQuiz'
import { useProgress } from '../store/progress'
import { AnswerTile, tileState } from './AnswerTile'
import { EmojiPicture } from './EmojiPicture'
import { ListenButton } from './ListenButton'
import { Demo } from './Demo'
import { Praise, QuizScreen } from './QuizScreen'

interface LetterQuestion {
  /** Za każdym pytaniem inny przykład tej samej litery (b jak balon / banan / biedronka…). */
  example: LetterExample
  options: string[]
}

const keyOf = (entry: LetterEntry) => entry.char
const learned = () => useProgress.getState().learnedLetters
/** Ile nowych liter jest naraz w grze. */
const WINDOW = 8

/** Litery w grze: opanowane i najbliższe nowe. Początkujący nie widzi „ź” ani „ą” nawet wśród błędnych odpowiedzi. */
function lettersInPlay(): string[] {
  const known = learned()
  const upcoming = LETTERS_BY_DIFFICULTY.map(keyOf).filter((c) => !known.includes(c)).slice(0, WINDOW)
  return [...known, ...upcoming]
}

function build(entry: LetterEntry, previous?: LetterQuestion): LetterQuestion {
  const example = pickExample(entry, Math.random, previous?.example.word)
  // Jeśli litera nie jest pierwsza w słowie-przykładzie (np. "y" w "ryba"),
  // obrazek sam w sobie podpowiada pierwszą literę słowa — trzeba ją
  // wykluczyć z dystraktorów, żeby obrazek nie naprowadzał na złą odpowiedź.
  const extraExcluded = example.highlightIndex !== 0 ? [example.word[0]] : []
  return { example, options: shuffle([entry.char, ...pickDistractors(entry.char, 3, Math.random, extraExcluded, lettersInPlay())]) }
}

const phrase = (entry: LetterEntry, { example }: Pick<LetterQuestion, 'example'>) => [
  { key: `letter-${entry.char}-${example.word}`, text: letterPhrase(example, entry.ttsName ?? entry.char) },
]

/** Poziom „Litery”: usłysz nazwę litery ("b jak balon"), wybierz ją z czterech. */
export function Level1Letters({ onBack }: { onBack: () => void }) {
  const markLetter = useProgress((s) => s.markLetter)
  const quiz = useQuiz<LetterEntry, LetterQuestion>({
    items: LETTERS_BY_DIFFICULTY,
    keyOf,
    learned,
    mark: markLetter,
    quizKey: 'letters',
    window: WINDOW,
    build,
    demo: keyOf,
    intro: 'Posłuchaj i znajdź literę.',
    prompt: phrase,
    afterMiss: (entry, question, answer) => [
      ...LETTERS_BY_DIFFICULTY.filter((l) => l.char === answer).flatMap((l) => phrase(l, { example: l.examples[0] })),
      LOOKING_FOR,
      ...phrase(entry, question),
    ],
    praise: phrase,
  })
  const { item, data } = quiz
  const { color, shadow } = levelInfo(1)

  if (quiz.phase === 'demo') {
    return (
      <QuizScreen level={1} quiz={quiz} onBack={onBack}>
        <Demo key={quiz.demoKey} first={phrase(item, data)} say={quiz.say} onDone={quiz.finishDemo}>
          {() => (
            <>
              <span className="text-8xl md:text-[10rem] tall:text-[14rem] font-bold leading-none" style={{ color }}>{item.upper}{item.char}</span>
              <span className="text-7xl md:text-9xl tall:text-[11rem] tall:leading-none" aria-hidden="true"><EmojiPicture emoji={data.example.emoji} /></span>
              <span className="text-3xl md:text-4xl tall:text-5xl font-bold text-slate-800">{letterPhrase(data.example, item.char)}</span>
            </>
          )}
        </Demo>
      </QuizScreen>
    )
  }

  return (
    <QuizScreen level={1} quiz={quiz} onBack={onBack}>
      <div className="flex items-center gap-4">
        <div className="min-w-24 h-24 md:min-w-36 md:h-36 tall:min-w-44 tall:h-44 px-3 rounded-3xl bg-sky/15 border-2 border-sky/40 flex items-center justify-center text-6xl md:text-8xl tall:text-9xl shadow-inner">
          <EmojiPicture emoji={data.example.emoji} />
        </div>
        <ListenButton color={color} shadow={shadow} onClick={quiz.repeat} />
      </div>
      <p className="text-2xl sm:text-3xl tall:text-4xl font-bold text-center text-slate-800">Która to litera?</p>

      <div className="grid grid-cols-2 sm:grid-cols-4 tall:grid-cols-2 gap-4 md:gap-5 w-full">
        {data.options.map((char) => (
          <AnswerTile
            key={`${quiz.id}-${char}`}
            state={tileState(quiz, char, item.char)}
            color={color}
            shadow={shadow}
            onClick={() => (char === item.char ? quiz.solve() : quiz.miss(char))}
            className="text-6xl md:text-7xl tall:text-8xl py-5 sm:py-7 md:py-9 tall:py-8"
          >
            {char}
          </AnswerTile>
        ))}
      </div>

      <Praise show={quiz.phase === 'solved'}>
        Super! {letterPhrase(data.example, item.char)} {data.example.emoji}
      </Praise>
    </QuizScreen>
  )
}
