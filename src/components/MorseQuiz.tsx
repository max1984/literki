import type { SpeechPart } from '../audio/useSpeech'
import { MORSE_ALPHABET, morseDisplay, morsePhrase, type MorseEntry } from '../data/morse'
import { pickDistractors, shuffle } from '../data/quiz'
import { LOOKING_FOR, useQuiz } from '../quiz/useQuiz'
import { useProgress } from '../store/progress'
import { AnswerTile, tileState } from './AnswerTile'
import { ListenButton } from './ListenButton'
import { Demo } from './Demo'
import { MorsePattern } from './MorsePattern'
import { Praise, QuizScreen } from './QuizScreen'

interface MorseQuestion {
  options: string[]
}

const COLOR = '#b45309'
const keyOf = (entry: MorseEntry) => entry.letter
const learned = () => useProgress.getState().learnedMorseQuiz
/** Ile nowych liter jest naraz w grze. */
const WINDOW = 8

function lettersInPlay(): string[] {
  const known = learned()
  const upcoming = MORSE_ALPHABET.map(keyOf).filter((c) => !known.includes(c)).slice(0, WINDOW)
  return [...known, ...upcoming]
}

function build(entry: MorseEntry): MorseQuestion {
  return { options: shuffle([entry.letter, ...pickDistractors(entry.letter, 3, Math.random, [], lettersInPlay())]) }
}

/** Sam ton, bez nazwy litery — to byłaby podpowiedź odpowiedzi. */
const prompt = (entry: MorseEntry): SpeechPart[] => [{ key: `morse-quiz-${entry.letter}`, text: '', morse: entry.code }]

/** Poziom „Alfabet Morse'a · Quiz”: usłysz (i zobacz) kod, wybierz literę z czterech. */
export function MorseQuiz({ onBack }: { onBack: () => void }) {
  const markMorseQuiz = useProgress((s) => s.markMorseQuiz)
  const quiz = useQuiz<MorseEntry, MorseQuestion>({
    items: MORSE_ALPHABET,
    keyOf,
    learned,
    mark: markMorseQuiz,
    quizKey: 'morse-quiz',
    window: WINDOW,
    build,
    demo: keyOf,
    intro: 'Posłuchaj kodu i znajdź literę.',
    prompt,
    afterMiss: (entry) => [LOOKING_FOR, ...prompt(entry)],
    praise: (entry) => [{ key: `morse-praise-${entry.letter}`, text: `${morsePhrase(entry)}!` }],
  })
  const { item, data } = quiz

  if (quiz.phase === 'demo') {
    return (
      <QuizScreen level="morse-quiz" quiz={quiz} onBack={onBack}>
        <Demo
          key={quiz.demoKey}
          first={prompt(item)}
          then={[{ key: `morse-demo-name-${item.letter}`, text: morsePhrase(item) }]}
          say={quiz.say}
          onDone={quiz.finishDemo}
        >
          {(joined) => (
            <>
              <MorsePattern code={item.code} color={COLOR} />
              {joined && (
                <span className="text-4xl sm:text-5xl tall:text-6xl font-bold text-slate-800 text-center">
                  {morseDisplay(item)}
                </span>
              )}
            </>
          )}
        </Demo>
      </QuizScreen>
    )
  }

  return (
    <QuizScreen level="morse-quiz" quiz={quiz} onBack={onBack}>
      <div className="flex flex-col items-center gap-3 w-full">
        <div className="w-full max-w-xl h-20 md:h-28 tall:h-32 px-4 rounded-3xl bg-sky/15 border-2 border-sky/40 flex items-center justify-center shadow-inner overflow-x-auto">
          <MorsePattern key={quiz.id} code={item.code} color={COLOR} />
        </div>
        <ListenButton color={COLOR} shadow="#78350f" onClick={quiz.repeat} />
      </div>
      <p className="text-2xl sm:text-3xl tall:text-4xl font-bold text-center text-slate-800">Która to litera?</p>

      <div className="grid grid-cols-2 sm:grid-cols-4 tall:grid-cols-2 gap-4 md:gap-5 w-full">
        {data.options.map((letter) => (
          <AnswerTile
            key={`${quiz.id}-${letter}`}
            state={tileState(quiz, letter, item.letter)}
            color={COLOR}
            shadow="#78350f"
            onClick={() => (letter === item.letter ? quiz.solve() : quiz.miss(letter))}
            className="text-6xl md:text-7xl tall:text-8xl py-5 sm:py-7 md:py-9 tall:py-8"
          >
            {letter.toUpperCase()}
          </AnswerTile>
        ))}
      </div>

      <Praise show={quiz.phase === 'solved'}>{morseDisplay(item)}!</Praise>
    </QuizScreen>
  )
}
